export const lessonList: {
  [key: string]: {
    title: string;
    assignment: {
      question: string;
      answer: string;
    }[];
  };
} = {
  '66212c72-53da-4b28-a732-062251e41949': {
    title: 'Introduction To Debate',
    assignment: [
      {
        question: 'What is an argument?',
        answer:
          'An argument is a statement used to convince someone to agree with you.',
      },
      {
        question: 'What is debate?',
        answer:
          'Debate is when we use arguments to either agree or disagree on a certain topic.',
      },
      {
        question: 'What do we call the topic of the debate?',
        answer: 'The topic of debate is called a motion.',
      },
      {
        question: 'Which team agrees with the motion?',
        answer:
          'The team that agrees with the motion is called the Proposition.',
      },
      {
        question: 'Which team disagrees with the motion?',
        answer:
          'The team that disagrees with the motion is called the Opposition.',
      },
    ],
  },
};
