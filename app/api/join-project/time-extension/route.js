import connectDB from '@/lib/db';
import JoinProject from '@/models/JoinProject';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/auth';

export async function POST(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }
    const body = await request.json();
    const { joinProjectId, type, hours, minutes } = body;
    if (
      !joinProjectId ||
      !type ||
      hours === undefined ||
      minutes === undefined
    ) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400 }
      );
    }
    const joinProject = await JoinProject.findById(joinProjectId);
    if (!joinProject) {
      return new Response(JSON.stringify({ error: 'JoinProject not found' }), {
        status: 404,
      });
    }
    if (String(joinProject.userId) !== String(user._id)) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
      });
    }
    const extension = {
      type,
      hours: Number(hours),
      minutes: Number(minutes),
      status: 'pending',
      requestedAt: new Date(),
    };
    joinProject.timeExtensions.push(extension);
    await joinProject.save();
    return new Response(
      JSON.stringify(
        joinProject.timeExtensions[joinProject.timeExtensions.length - 1]
      ),
      { status: 201 }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function GET(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);

    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    let query = {};

    if (user.role === 'user') {
      query.userId = user._id;
    } else if (user.role === 'merchant') {
      const connectedUsers = await User.find({
        referralCode: user.invitationCode,
        role: 'user',
      }).select('_id');

      query.userId = { $in: connectedUsers.map((u) => u._id) };
    } else if (user.role === 'admin') {
      const merchants = await User.find({
        referralCode: user.invitationCode,
        role: 'merchant',
      }).select('invitationCode');

      const merchantCodes = merchants.map((m) => m.invitationCode);

      const connectedUsers = await User.find({
        referralCode: { $in: merchantCodes },
        role: 'user',
      }).select('_id');

      query.userId = { $in: connectedUsers.map((u) => u._id) };
    } else if (user.role === 'super-admin') {
      query = {};
    } else {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
      });
    }

    const joinProjects = await JoinProject.find(query)
      .populate({
        path: 'projectId',
        populate: {
          path: 'userId',
          select: 'name email role invitationCode referralCode',
        },
      })
      .populate('userId')
      .lean();

    const allExtensions = [];
    for (const jp of joinProjects) {
      if (Array.isArray(jp.timeExtensions)) {
        jp.timeExtensions.forEach((ext, idx) => {
          allExtensions.push({
            ...ext,
            joinProjectId: jp._id,
            projectId: jp.projectId,
            userId: jp.userId,
            extensionIndex: idx,
          });
        });
      }
    }

    return new Response(JSON.stringify(allExtensions), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function PATCH(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);
    if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }
    const body = await request.json();
    const { joinProjectId, extensionIndex, status, adminNotes } = body;
    if (
      !joinProjectId ||
      extensionIndex === undefined ||
      !['approved', 'rejected'].includes(status)
    ) {
      return new Response(
        JSON.stringify({ error: 'Missing or invalid fields' }),
        { status: 400 }
      );
    }
    const joinProject = await JoinProject.findById(joinProjectId);
    if (
      !joinProject ||
      !Array.isArray(joinProject.timeExtensions) ||
      !joinProject.timeExtensions[extensionIndex]
    ) {
      return new Response(
        JSON.stringify({ error: 'Time extension not found' }),
        { status: 404 }
      );
    }
    joinProject.timeExtensions[extensionIndex].status = status;
    joinProject.timeExtensions[extensionIndex].respondedAt = new Date();
    if (adminNotes)
      joinProject.timeExtensions[extensionIndex].adminNotes = adminNotes;
    await joinProject.save();
    return new Response(
      JSON.stringify(joinProject.timeExtensions[extensionIndex]),
      { status: 200 }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
