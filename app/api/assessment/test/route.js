// /app/api/test/attempt/route.js
import connectDB from '@/lib/db';
import TestResult from '@/models/TestResult';
import User from '@/models/User'; // Make sure to import User model
import { NextResponse } from 'next/server';

// POST /api/test/attempt
export async function POST(req) {
  try {
    await connectDB();
    const { userId, category, questions } = await req.json();

    if (!userId || !category || !questions || !Array.isArray(questions)) {
      return NextResponse.json(
        { error: 'Missing or invalid fields.' },
        { status: 400 }
      );
    }

    // Save the test result
    const testResult = new TestResult({
      userId,
      category,
      questions,
    });

    await testResult.save();

    // Update user's trainingDone array
    const user = await User.findById(userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    // Add category if not already completed
    if (!user.trainingDone.includes(category)) {
      user.trainingDone.push(category);

      user.level =
        category === 'intern'
          ? 'junior'
          : category === 'junior'
          ? 'senior'
          : user.level; // if category is neither 'intern' nor 'junior', keep existing level
      await user.save();
    }

    return NextResponse.json({
      message: 'Test attempted successfully!',
      testResult,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
