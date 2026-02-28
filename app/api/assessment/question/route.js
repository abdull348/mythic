import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import TrainingQuestion from '@/models/TrainingQuestion';
import User from '@/models/User';

export async function POST(req) {
  try {
    await connectDB();
    const { question, category } = await req.json();
    
    // You can also verify admin from req.user if you have auth middleware
    // For now assuming it’s admin access.

    if (!question || !category) {
      return NextResponse.json({ error: 'Question and category are required' }, { status: 400 });
    }

    const newQuestion = await TrainingQuestion.create({ question, category });
    return NextResponse.json({ message: 'Question added successfully', question: newQuestion });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // If Admin or Super Admin — fetch all grouped by category
    if (user.role === 'admin' || user.role === 'merchant') {
      const questions = await TrainingQuestion.find().lean();

      const groupedQuestions = {
        intern: [],
        junior: [],
        senior: []
      };

      questions.forEach(q => {
        groupedQuestions[q.category].push(q);
      });

      return NextResponse.json(groupedQuestions);
    }

    // If normal user — fetch based on their level (category)
    const questions = await TrainingQuestion.find({ category: user.level }).lean();
    return NextResponse.json(questions);

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await connectDB();
    const { questionId, question, category } = await req.json();

    if (!questionId) {
      return NextResponse.json({ error: 'Question ID is required' }, { status: 400 });
    }

    const updatedQuestion = await TrainingQuestion.findByIdAndUpdate(
      questionId,
      { question, category },
      { new: true }
    );

    if (!updatedQuestion) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Question updated successfully', question: updatedQuestion });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const questionId = searchParams.get('questionId');

    if (!questionId) {
      return NextResponse.json({ error: 'Question ID is required' }, { status: 400 });
    }

    const deletedQuestion = await TrainingQuestion.findByIdAndDelete(questionId);

    if (!deletedQuestion) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Question deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
