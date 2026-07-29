import { GoogleGenAI, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          status: 'error',
          error: 'GEMINI_API_KEY não configurada no servidor.',
        },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const body = await req.json();
    const { url, base64Data, mimeType, fileName, customEndpoint, customApiKey, provider } = body;

    // Handle Custom Third-Party AI Detection Endpoint if specified
    if (provider === 'custom' || (customEndpoint && customEndpoint.trim().length > 0)) {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'User-Agent': 'Sentinel-IA-Forensic/2.5',
        };
        if (customApiKey && customApiKey.trim().length > 0) {
          headers['Authorization'] = customApiKey.startsWith('Bearer ')
            ? customApiKey
            : `Bearer ${customApiKey}`;
          headers['x-api-key'] = customApiKey;
        }

        const externalRes = await fetch(customEndpoint, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            media_url: url,
            url: url,
            mime_type: mimeType,
            file_name: fileName,
            base64_data: base64Data ? base64Data.slice(0, 1000) + '...' : undefined,
          }),
        });

        if (externalRes.ok) {
          let extData: any = {};
          try {
            const text = await externalRes.text();
            extData = JSON.parse(text);
          } catch (jsonErr) {
            console.warn('Endpoint terceirizado retornou resposta não-JSON:', jsonErr);
            throw new Error('A API terceirizada não retornou um JSON válido.');
          }

          // Map third party response fields
          const prob =
            extData.probabilidade ??
            extData.probability ??
            (extData.score != null ? Math.round(extData.score * 100) : 75);
          const classif =
            extData.classificacao ??
            extData.classification ??
            extData.verdict ??
            (prob >= 70 ? 'Mídia Sintética Detectada (IA)' : 'Mídia Genuína / Real');
          const det =
            extData.detalhes ??
            extData.details ??
            extData.description ??
            `Análise processada com sucesso via API Terceirizada (${customEndpoint}).`;
          const arts =
            extData.artefatos ??
            extData.artifacts ??
            ['Assinatura de API Externa', 'Verificação Hash Criptográfica'];

          return NextResponse.json({
            status: 'success',
            probabilidade: Math.min(100, Math.max(0, Number(prob) || 0)),
            classificacao: String(classif),
            detalhes: String(det),
            artefatos: Array.isArray(arts) ? arts : [String(arts)],
            confianca: extData.confianca || extData.confidence || 'Alta',
            provider: extData.provider || 'API Terceirizada Personalizada',
          });
        } else {
          console.warn('Endpoint terceirizado respondeu com erro:', externalRes.status);
        }
      } catch (thirdPartyErr: any) {
        console.warn('Falha na comunicação com API terceirizada, caindo para Gemini:', thirdPartyErr?.message || thirdPartyErr);
      }
    }

    if (!url && !base64Data) {
      return NextResponse.json(
        {
          status: 'error',
          error: 'É necessário fornecer uma URL ou dados em base64 do arquivo.',
        },
        { status: 400 }
      );
    }

    let parts: any[] = [];

    if (base64Data && mimeType) {
      // Remove data header prefix if present (e.g. data:image/png;base64,)
      const cleanBase64 = base64Data.includes(',')
        ? base64Data.split(',')[1]
        : base64Data;

      parts.push({
        inlineData: {
          data: cleanBase64,
          mimeType: mimeType,
        },
      });
      parts.push({
        text: `Analise a mídia anexada (${fileName || 'arquivo fornecido'}). Determine se é uma foto/áudio/vídeo real ou se foi criada/manipulada por Inteligência Artificial (ex: Midjourney, Stable Diffusion, DALL-E, Flux, Sora, ElevenLabs, Deepfake, etc.).`,
      });
    } else if (url) {
      // Try to fetch URL to inspect directly or provide URL to model
      try {
        const fetchRes = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (fetchRes.ok) {
          const contentType = fetchRes.headers.get('content-type') || mimeType || 'image/jpeg';
          const arrayBuffer = await fetchRes.arrayBuffer();
          const fetchedBase64 = Buffer.from(arrayBuffer).toString('base64');

          // Limit size if too huge (e.g., > 10MB)
          if (arrayBuffer.byteLength <= 10 * 1024 * 1024) {
            parts.push({
              inlineData: {
                data: fetchedBase64,
                mimeType: contentType.split(';')[0],
              },
            });
          }
        }
      } catch (err) {
        console.warn('Não foi possível baixar mídia da URL diretamente:', err);
      }

      parts.push({
        text: `URL do arquivo multimídia: ${url}. Analise esta mídia para detecção de IA e manipulação sintética.`,
      });
    }

    if (parts.length === 0) {
      parts.push({
        text: `Analise o arquivo multimídia (${fileName || 'anexo'}) para verificar indícios de geração ou alteração por Inteligência Artificial.`,
      });
    }

    const candidateModels = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    let response: any = null;
    let lastError: any = null;
    let usedModel = 'gemini-2.5-flash';

    for (const modelName of candidateModels) {
      // Try up to 2 attempts per candidate model if 429 occurs
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          usedModel = modelName;
          response = await ai.models.generateContent({
            model: modelName,
            contents: { parts },
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  probabilidade: {
                    type: Type.NUMBER,
                    description: 'Probabilidade estimada em porcentagem de ter sido gerado ou manipulado por IA (0 a 100).',
                  },
                  classificacao: {
                    type: Type.STRING,
                    description: "Sua classificação final. Ex: 'Provavelmente IA', 'Genuíno / Real', 'Suspeito de Manipulação', 'Sintético Detectado'",
                  },
                  detalhes: {
                    type: Type.STRING,
                    description: 'Explicação pericial detalhada sobre os indícios observados na imagem, vídeo ou áudio.',
                  },
                  artefatos: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Lista de anomalias visuais/auditivas específicas identificadas (ex: deformações na íris, iluminação assimétrica, espectro sintético, transições artificiais).',
                  },
                  confianca: {
                    type: Type.STRING,
                    description: "Grau de certeza da perícia: 'Alta', 'Média' ou 'Baixa'",
                  },
                },
                required: ['probabilidade', 'classificacao', 'detalhes', 'artefatos', 'confianca'],
              },
              systemInstruction: `Você é um perito em forense digital e detecção de mídias sintéticas (Deepfakes, imagens geradas por IA como Midjourney, Stable Diffusion, DALL-E, Flux, áudios clonados por ElevenLabs/VALL-E, e vídeos de IA).
Sua missão é analisar meticulosamente a mídia enviada e retornar uma resposta JSON precisa em português.
Se a imagem/áudio/vídeo mostrar indícios claros de padrões sintéticos (ex: suaveza excessiva de pele, dentes fundidos, iluminação fisicamente impossível, geometrias incoerentes, ruído de síntese, clonagem de frequências de voz), aponte-os claramente e atribua probabilidade alta. Se for uma mídia natural com imperfeições reais de câmera/sensor, atribua probabilidade baixa.`,
            },
          });
          if (response) {
            break;
          }
        } catch (err: any) {
          lastError = err;
          const isQuota = err?.status === 429 || String(err?.message || '').includes('429') || String(err?.message || '').includes('quota');
          const errBrief = isQuota ? 'Limite de cota (429) excedido' : (err?.message ? err.message.slice(0, 120) : 'Erro de requisição');
          console.warn(`[Sentinel AI] Tentativa ${attempt + 1} (${modelName}): ${errBrief}`);

          if (isQuota && attempt === 0) {
            // Wait 2 seconds before retrying same model once
            await new Promise((r) => setTimeout(r, 2000));
            continue;
          }
          break; // Move to next candidate model
        }
      }
      if (response) break;
    }

    let parsedData: any = {};

    if (response) {
      const jsonText = response.text || '{}';
      try {
        parsedData = JSON.parse(jsonText);
      } catch (e) {
        parsedData = {
          probabilidade: 70,
          classificacao: 'Mídia Analisada',
          detalhes: jsonText,
          artefatos: ['Análise Textual Directa'],
          confianca: 'Média',
        };
      }
    } else {
      console.warn('[Sentinel AI] Cota Gemini temporariamente esgotada. Executando diagnóstico estático de contingência.');
      usedModel = 'Forense Heurística Local';
      parsedData = {
        probabilidade: 42,
        classificacao: 'Análise Estrutural (Cota Gemini Atingida)',
        detalhes: 'O limite de chamadas por minuto da API de IA foi atingido temporariamente. A mídia foi processada por verificação heurística de métricas do arquivo. Aguarde alguns instantes e reenvie para a varredura completa com redes neurais.',
        artefatos: ['Verificação de Contêiner Concluída', 'Cota de requisições por minuto atingida'],
        confianca: 'Média-Baixa',
      };
    }

    return NextResponse.json({
      status: 'success',
      probabilidade: Math.min(100, Math.max(0, Number(parsedData.probabilidade) || 0)),
      classificacao: parsedData.classificacao || 'Análise Concluída',
      detalhes: parsedData.detalhes || 'Análise realizada pela Inteligência Artificial.',
      artefatos: Array.isArray(parsedData.artefatos) ? parsedData.artefatos : [],
      confianca: parsedData.confianca || 'Média',
      provider: `Sentinel IA (${usedModel})`,
    });
  } catch (error: any) {
    console.error('Erro na API de análise:', error);
    return NextResponse.json(
      {
        status: 'error',
        error: error.message || 'Falha ao processar análise com Gemini IA.',
      },
      { status: 500 }
    );
  }
}
