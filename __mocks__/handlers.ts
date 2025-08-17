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
            {
              id: '27e72eb9-a0ad-4714-bd7a-c148ac1b903e',
              email: 'neil.huyton@gmail.com',
              password: '$2b$10$3T7JTgXV0uQsQD4jIwE9H.4A8S7L5/sPEbU/x/IaI21ey9rintyZO',
              verificationToken: '42c6b154-c097-4a71-9b34-5b28669ea467',
              isEmailVerified: false,
              resetPasswordToken: null,
              resetPasswordTokenExpiresAt: null,
              createdAt: '2025-08-16T10:40:39.214Z',
              updatedAt: '2025-08-16T10:40:39.214Z',
            },
            {
              id: 'fb208768-1bf8-4f8d-bcad-1f94c882ed93',
              email: 'hi@neilhuyton.com',
              password: '$2b$10$RBmt.5/HTA/qk5Y47NYgvuZ5TA0AurgAUy0vDeytiUKsvZUeR.lrG',
              verificationToken: null,
              isEmailVerified: true,
              resetPasswordToken: null,
              resetPasswordTokenExpiresAt: null,
              createdAt: '2025-08-16T19:57:56.561Z',
              updatedAt: '2025-08-16T19:58:22.721Z',
            },
          ],
        },
      },
    ];
    console.log('MSW responding with:', response);
    return HttpResponse.json(response, { status: 200 });
  }),
  http.post('http://localhost/.netlify/functions/trpc', async ({ request }) => {
    const body = (await request.json()) as unknown;
    const json = body as { json: { path: string; input: { email: string; password: string } } };
    console.log('MSW intercepted:', {
      method: request.method,
      url: request.url,
      body: json,
    });

    if (json.json?.path === 'register') {
      if (!json.json.input.email.includes('@')) {
        return HttpResponse.json(
          { error: { message: 'Invalid email address', code: 'BAD_REQUEST' } },
          { status: 400 }
        );
      }
      if (json.json.input.password.length < 8) {
        return HttpResponse.json(
          { error: { message: 'Password must be at least 8 characters', code: 'BAD_REQUEST' } },
          { status: 400 }
        );
      }
      return HttpResponse.json({
        result: {
          data: {
            id: 'new-user-id',
            email: json.json.input.email,
          },
        },
      });
    }

    return HttpResponse.json({ error: 'No matching handler' }, { status: 404 });
  }),
];