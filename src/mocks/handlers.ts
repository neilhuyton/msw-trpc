import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('http://localhost/.netlify/functions/trpc/getUsers', ({ request }) => {
    const url = new URL(request.url);
    console.log('MSW intercepted:', {
      url: request.url,
      pathname: url.pathname,
      query: url.searchParams.toString(),
    });
    const response = [
      {
        result: {
          data: [
            { id: '1', email: 'user1@example.com' },
            { id: '2', email: 'user2@example.com' },
          ],
        },
      },
    ];
    console.log('MSW responding with:', response);
    return HttpResponse.json(response, { status: 200 });
  }),
  http.all('*', ({ request }) => {
    console.log('MSW unmatched request:', {
      method: request.method,
      url: request.url,
    });
    return HttpResponse.json({ error: 'No matching handler' }, { status: 404 });
  }),
];