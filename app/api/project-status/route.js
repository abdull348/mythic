import connectDB from '@/lib/db';
import JoinProject from '@/models/JoinProject';
import Transaction from '@/models/Transaction';
import Project from '@/models/Project';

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
    let { projectId, userId, projectJoinId, status } = body;

    if (!projectJoinId) {
      const latestJoin = await JoinProject.findOne({ projectId, userId }).sort({
        createdAt: -1,
      });

      if (!latestJoin) {
        return new Response(
          JSON.stringify({
            error: 'Join request not found for given project and user',
          }),
          { status: 404 }
        );
      }

      projectJoinId = latestJoin._id;
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return new Response(JSON.stringify({ error: 'Project not found' }), {
        status: 404,
      });
    }

    const securityDeposit = project.securityDeposit || 0;

    await Transaction.create({
      user: userId,
      transactionType: 'purchase',
      forwardAddress: '4747JHKF8765',
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date(),
      purchase: securityDeposit,
    });

    const updated = await JoinProject.findByIdAndUpdate(
      projectJoinId,
      { status, approvedAt: new Date() },
      { new: true }
    );

    if (!updated) {
      return new Response(JSON.stringify({ error: 'Join request not found' }), {
        status: 404,
      });
    }

    return new Response(
      JSON.stringify({ message: 'Project Join approved', data: updated }),
      { status: 200 }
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

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const userId = searchParams.get('userId') || user._id;

    if (!projectId) {
      return new Response(JSON.stringify({ error: 'projectId is required' }), {
        status: 400,
      });
    }

    const latestJoin = await JoinProject.findOne({ projectId, userId }).sort({
      createdAt: -1,
    });

    if (!latestJoin) {
      return new Response(JSON.stringify({ status: 'none' }), { status: 200 });
    }

    let latestTimeExtension = null;
    if (latestJoin.timeExtensions && latestJoin.timeExtensions.length > 0) {
      latestTimeExtension = [...latestJoin.timeExtensions].sort(
        (a, b) => new Date(b.requestedAt) - new Date(a.requestedAt)
      )[0];
    }

    return new Response(
      JSON.stringify({
        status: latestJoin.status,
        approvedAt: latestJoin.approvedAt,
        joinProjectId: latestJoin._id,
        timeExtension: latestTimeExtension || null,
      }),
      { status: 200 }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
