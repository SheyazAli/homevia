// Browsers only talk to the website, so photos also pass through it.
export async function GET(
  _request: Request,
  { params }: RouteContext<'/photos/[name]'>,
) {
  const { name } = await params;

  try {
    const photo = await fetch(
      `${process.env.PROPERTY_URL}/photos/${encodeURIComponent(name)}`,
      { cache: 'no-store' },
    );

    if (!photo.ok) {
      return new Response('Photo not found', { status: 404 });
    }

    return new Response(photo.body, {
      headers: {
        'Content-Type': photo.headers.get('Content-Type') ?? '',
        'Cache-Control': photo.headers.get('Cache-Control') ?? '',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Could not load a photo', error);
    return new Response('Photo not available', { status: 503 });
  }
}
