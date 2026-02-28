import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/auth';

export async function PATCH(request) {
  try {
    await connectDB();

    const currentUser = await getUserFromToken(request);
    if (!currentUser) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const updates = await request.json();

    const disallowedFields = [
      'password',
      'withdrawPassword',
      '_id',
      'email',
      'role',
    ];
    disallowedFields.forEach((field) => {
      if (updates.hasOwnProperty(field)) {
        delete updates[field];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(
      currentUser._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password -withdrawPassword');

    if (!updatedUser) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(
      { message: 'Profile updated successfully', user: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}
