import { callIdentity, callProperty } from './services';

describe('calling the services', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    process.env.IDENTITY_URL = 'http://identity';
    process.env.PROPERTY_URL = 'http://property';
    fetchMock.mockReset();
    global.fetch = fetchMock;
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  function reply(status: number, body: object) {
    fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status }));
  }

  it('gives the data when the service accepts the request', async () => {
    reply(200, [{ id: '1' }]);

    expect(await callProperty('/properties')).toEqual({
      ok: true,
      data: [{ id: '1' }],
    });
    expect(fetchMock.mock.calls[0][0]).toBe('http://property/properties');
  });

  it('sends the login token and the details', async () => {
    reply(201, {});

    await callProperty('/properties', { token: 'abc', body: { price: 1 } });

    const options = fetchMock.mock.calls[0][1];
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer abc');
    expect(options.body).toBe('{"price":1}');
  });

  it('accepts an empty answer', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    expect(await callProperty('/saved/1', { method: 'PUT' })).toEqual({
      ok: true,
      data: undefined,
    });
    expect(fetchMock.mock.calls[0][1].method).toBe('PUT');
  });

  it('sends photos as a form, not as JSON', async () => {
    reply(201, {});
    const form = new FormData();

    await callProperty('/properties', { body: form });

    const options = fetchMock.mock.calls[0][1];
    expect(options.body).toBe(form);
    expect(options.headers).not.toHaveProperty('Content-Type');
  });

  it("passes on the service's own message for a user mistake", async () => {
    reply(400, { message: 'Title is required' });

    expect(await callProperty('/properties')).toEqual({
      ok: false,
      status: 400,
      message: 'Title is required',
    });
  });

  it('hides the message when the service itself fails', async () => {
    reply(500, { message: 'Internal server error' });

    const answer = await callIdentity('/profile');

    expect(answer).toMatchObject({
      ok: false,
      message: 'Something went wrong. Please try again in a moment.',
    });
  });

  it('gives a friendly message when the service is not running', async () => {
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));

    expect(await callIdentity('/profile')).toEqual({
      ok: false,
      status: 503,
      message: 'Something went wrong. Please try again in a moment.',
    });
  });
});
