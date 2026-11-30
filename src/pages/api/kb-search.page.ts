import type { NextApiRequest, NextApiResponse } from 'next'
import { getKBCatalog } from '../../server/kb-content'
import { searchArticles } from '../../components/KnowledgeHub/content'
import { API_VERSION, methodNotAllowed, sendProblem } from '../../server/api-problem'

// Local corpus only. No analytics or third-party credentials exposed.
// Also served as /api/v1/kb-search, the versioned path in openapi.json.
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return sendProblem(res, req.method, methodNotAllowed(['GET']), ['GET'])
  const q = typeof req.query.q === 'string' ? req.query.q.slice(0, 200) : ''
  const locale = typeof req.query.locale === 'string' ? req.query.locale : 'en'
  const matches = searchArticles(q, getKBCatalog(locale, true))
  const articles = matches.slice(0, 5).map(article => {
    delete article.text
    return article
  })
  res.setHeader('Cache-Control', 'public, max-age=60')
  res.setHeader('X-Total-Count', String(matches.length))
  res.setHeader('API-Version', API_VERSION)
  return res.json(articles)
}
