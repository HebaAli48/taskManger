let io;

export const setSocketIO = (socketIO) => {
  io = socketIO;
};

export const sendNotification = (userId, notification) => {
  if (io) {
    io.to(userId.toString()).emit('notification', notification);
  }
};

export const sendTaskUpdate = (userId, task) => {
  if (io) {
    io.to(userId.toString()).emit('taskUpdate', task);
  }
};
