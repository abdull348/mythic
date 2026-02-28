export default function Loading() {
  return (
    <div className='fixed inset-0 bg-white/30 backdrop-blur-sm z-50 flex items-center justify-center'>
      <div className='animate-spin rounded-full h-14 w-14 border-t-4 border-b-4 border-indigo-700'></div>
    </div>
  );
}
