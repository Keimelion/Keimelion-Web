import { createServer } from 'node:http'
import type { IncomingMessage, Server, ServerResponse } from 'node:http'
import type { ApiErrorBodyInput } from '@keimelion/sdk/schemas'
import { OCCASION_TYPES_RESPONSE } from './api-fixtures'
import {
  BROKEN_LIST_SLUG,
  EMPTY_LIST_RESPONSE,
  EMPTY_LIST_SLUG,
  FRENCH_LIST_RESPONSE,
  FRENCH_LIST_SLUG,
  INSPIRATION_LIST_RESPONSE,
  INSPIRATION_LISTS_RESPONSE,
  INSPIRATION_SLUG,
  OCCASION_LIST_RESPONSES,
  WEDDING_LIST_RESPONSE,
  WEDDING_SLUG,
} from './public-list-fixtures'

export const SERVER_API_MOCK_PORT = 3099

const HTTP_OK = 200
const HTTP_NOT_FOUND = 404
const HTTP_SERVER_ERROR = 500

interface MockResponse {
  status: number
  body: unknown
}

const NOT_FOUND_RESPONSE: MockResponse = {
  status: HTTP_NOT_FOUND,
  body: { message: 'Not found', code: 'NOT_FOUND', metadata: {} } satisfies ApiErrorBodyInput,
}

const SERVER_RESPONSES: ReadonlyMap<string, MockResponse> = new Map([
  ...[...OCCASION_LIST_RESPONSES].map(([slug, body]): [string, MockResponse] => [
    `GET /v1/public/lists/${slug}`,
    { status: HTTP_OK, body },
  ]),
  ['GET /v1/occasion-types', { status: HTTP_OK, body: OCCASION_TYPES_RESPONSE }],
  [`GET /v1/public/lists/${WEDDING_SLUG}`, { status: HTTP_OK, body: WEDDING_LIST_RESPONSE }],
  [`GET /v1/public/lists/${EMPTY_LIST_SLUG}`, { status: HTTP_OK, body: EMPTY_LIST_RESPONSE }],
  [
    `GET /v1/public/lists/${INSPIRATION_SLUG}`,
    { status: HTTP_OK, body: INSPIRATION_LIST_RESPONSE },
  ],
  [`GET /v1/public/lists/${FRENCH_LIST_SLUG}`, { status: HTTP_OK, body: FRENCH_LIST_RESPONSE }],
  ['GET /v1/public/inspiration-lists', { status: HTTP_OK, body: INSPIRATION_LISTS_RESPONSE }],
  [
    `GET /v1/public/lists/${BROKEN_LIST_SLUG}`,
    {
      status: HTTP_SERVER_ERROR,
      body: { message: 'Internal error', code: 'INTERNAL_ERROR', metadata: {} },
    },
  ],
])

export function startServerApiMock(): Promise<Server> {
  const server = createServer(answerRequest)
  return new Promise((resolve) => {
    server.listen(SERVER_API_MOCK_PORT, () => {
      resolve(server)
    })
  })
}

function answerRequest(request: IncomingMessage, response: ServerResponse): void {
  const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
  const mockResponse =
    SERVER_RESPONSES.get(`${request.method ?? 'GET'} ${pathname}`) ?? NOT_FOUND_RESPONSE
  response.writeHead(mockResponse.status, { 'content-type': 'application/json' })
  response.end(JSON.stringify(mockResponse.body))
}
