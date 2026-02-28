import { motion } from 'framer-motion';

const FloatingBubble = ({ top, left, right, bottom, delay = 0 }) => {
  return (
    <motion.div
      className='absolute hidden md:block'
      style={{ top, left, right, bottom }}
      animate={{
        y: [-20, 20, -20],
        x: [-10, 10, -10],
        rotate: [0, 180, 360],
      }}
      transition={{
        duration: 15 + Math.random() * 10,
        repeat: Infinity,
        repeatType: 'loop',
        delay,
      }}
    >
      <div className='w-12 h-12 bg-indigo-300/20 rounded-full backdrop-blur-md'></div>
    </motion.div>
  );
};

export default FloatingBubble;
