import connectDB from '@/lib/db';
import JoinProject from '@/models/JoinProject';
import { getUserFromToken } from '@/lib/auth';

export async function POST(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);

    if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const { joinProjectId, extensionIndex, amountUSD, adminNotes } =
      await request.json();

    if (
      !joinProjectId ||
      extensionIndex === undefined ||
      amountUSD === undefined
    ) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400 }
      );
    }

    const joinProject = await JoinProject.findById(joinProjectId);
    if (!joinProject || !joinProject.timeExtensions?.[extensionIndex]) {
      return new Response(
        JSON.stringify({ error: 'Time extension not found' }),
        { status: 404 }
      );
    }

    const extension = joinProject.timeExtensions[extensionIndex];
    extension.status = 'rejected';
    extension.respondedAt = new Date();
    extension.amountUSD = amountUSD;
    if (adminNotes) extension.adminNotes = adminNotes;

    await joinProject.save();

    return new Response(JSON.stringify(extension), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
