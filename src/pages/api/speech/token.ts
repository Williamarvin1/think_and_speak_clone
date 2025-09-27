import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const key = process.env.AZURE_SPEECH_KEY
  const region = process.env.AZURE_SPEECH_REGION
  if (!key || !region) {
    // return res.status(500).json({
    //   error: 'Missing AZURE_SPEECH_KEY or AZURE_SPEECH_REGION',
    // })
    return res.status(200).json({
      statusCode: 500,
      error: 'Missing AZURE_SPEECH_KEY or AZURE_SPEECH_REGION',
    })
  }

  try {
    const response = await fetch(
      `https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`,
      {
        method: 'POST',
        headers: { 'Ocp-Apim-Subscription-Key': key },
        // No body required
      },
    )

    if (!response.ok) {
      const text = await response.text()
      // return res.status(500).json({
      //   error: `Token exchange failed: ${response.status} ${text}`,
      // })
      return res.status(200).json({
        statusCode: 500,
        error: `Token exchange failed: ${response.status} ${text}`,
      })
    }

    const token = await response.text()
    // return res.status(200).json({ token, region })
    return res.status(200).json({
      statusCode: 200,
      data: {
        token,
        region,
      },
    })
  } catch (err: any) {
    console.log(`/api/speech/token err`, err)
    // return res.status(500).json({
    //   error: err?.message ?? 'Failed to fetch token',
    // })
    return res.status(200).json({
      statusCode: 500,
      error: err?.message ?? 'Failed to fetch token',
    })
  }
}
