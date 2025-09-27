import { FC, createContext, useContext, useState } from 'react';

type LessonAssignmentContextProps = {
  numberOfAssignments: number | undefined;
  averageScore: number | undefined;
  averageAccuracy: number | undefined;
  averageFluency: number | undefined;
  averageCompleteness: number | undefined;
  averagePronunciation: number | undefined;
  scoreList: number[];
  accuracyList: number[];
  fluencyList: number[];
  completenessList: number[];
  pronunciationList: number[];
  setNumberOfAssignments: React.Dispatch<
    React.SetStateAction<number | undefined>
  >;
  setAverageScore: React.Dispatch<React.SetStateAction<number | undefined>>;
  setAverageAccuracy: React.Dispatch<React.SetStateAction<number | undefined>>;
  setAverageFluency: React.Dispatch<React.SetStateAction<number | undefined>>;
  setAverageCompleteness: React.Dispatch<
    React.SetStateAction<number | undefined>
  >;
  setAveragePronunciation: React.Dispatch<
    React.SetStateAction<number | undefined>
  >;
  setScoreList: React.Dispatch<React.SetStateAction<number[]>>;
  setAccuracyList: React.Dispatch<React.SetStateAction<number[]>>;
  setFluencyList: React.Dispatch<React.SetStateAction<number[]>>;
  setCompletenessList: React.Dispatch<React.SetStateAction<number[]>>;
  setPronunciationList: React.Dispatch<React.SetStateAction<number[]>>;
};

const LessonAssignmentContext = createContext<LessonAssignmentContextProps>({
  numberOfAssignments: undefined,
  averageScore: undefined,
  averageAccuracy: undefined,
  averageFluency: undefined,
  averageCompleteness: undefined,
  averagePronunciation: undefined,
  scoreList: [],
  accuracyList: [],
  fluencyList: [],
  completenessList: [],
  pronunciationList: [],
  setNumberOfAssignments: () => {},
  setAverageScore: () => {},
  setAverageAccuracy: () => {},
  setAverageFluency: () => {},
  setAverageCompleteness: () => {},
  setAveragePronunciation: () => {},
  setScoreList: () => {},
  setAccuracyList: () => {},
  setFluencyList: () => {},
  setCompletenessList: () => {},
  setPronunciationList: () => {},
});

export const useLessonAssignmentContext = () =>
  useContext(LessonAssignmentContext);

export const LessonAssignmentContextProvider: FC<{
  children: React.ReactNode;
}> = (props) => {
  const [numberOfAssignments, setNumberOfAssignments] = useState<
    number | undefined
  >();

  const [averageScore, setAverageScore] = useState<number | undefined>();
  const [averageAccuracy, setAverageAccuracy] = useState<number | undefined>();
  const [averageFluency, setAverageFluency] = useState<number | undefined>();
  const [averageCompleteness, setAverageCompleteness] = useState<
    number | undefined
  >();
  const [averagePronunciation, setAveragePronunciation] = useState<
    number | undefined
  >();
  const [scoreList, setScoreList] = useState<number[]>([]);
  const [accuracyList, setAccuracyList] = useState<number[]>([]);
  const [fluencyList, setFluencyList] = useState<number[]>([]);
  const [completenessList, setCompletenessList] = useState<number[]>([]);
  const [pronunciationList, setPronunciationList] = useState<number[]>([]);

  return (
    <LessonAssignmentContext.Provider
      value={{
        numberOfAssignments,
        averageScore,
        averageAccuracy,
        averageFluency,
        averageCompleteness,
        averagePronunciation,
        scoreList,
        accuracyList,
        fluencyList,
        completenessList,
        pronunciationList,
        setNumberOfAssignments,
        setAverageScore,
        setAverageAccuracy,
        setAverageFluency,
        setAverageCompleteness,
        setAveragePronunciation,
        setScoreList,
        setAccuracyList,
        setFluencyList,
        setCompletenessList,
        setPronunciationList,
      }}
    >
      {props.children}
    </LessonAssignmentContext.Provider>
  );
};
