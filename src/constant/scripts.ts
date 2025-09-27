import { capitalize } from 'lodash'
import { format, subDays, subMonths, subYears, subWeeks } from 'date-fns'
import { SortOrder } from '~/api/call/type'
import { Script } from '~/redux/scripts/type'

export const scriptList = [
  {
    id: 1,
    name: 'Script 6',
    script:
      'After a while, Lily came across a sparkling stream. The water was clear and cool. She sat down on a rock to enjoy her snacks. While munching on her apple, she noticed...',
    createTime: '2025-01-15T16:02:00',
    bestScore: 82,
    practiceCount: 3,
  },
  {
    id: 2,
    name: 'Script 5',
    script:
      'After a while, Lily came across a sparkling stream. The water was clear and cool. She sat down on a rock to enjoy her snacks. While munching on her apple, she noticed...',
    createTime: '2025-01-15T16:02:00',
    bestScore: 82,
    practiceCount: 3,
  },
  {
    id: 3,
    name: 'Script 4',
    script:
      'After a while, Lily came across a sparkling stream. The water was clear and cool. She sat down on a rock to enjoy her snacks. While munching on her apple, she noticed...',
    createTime: '2025-01-15T16:02:00',
    bestScore: 82,
    practiceCount: 3,
  },
  {
    id: 4,
    name: 'Script 3',
    script:
      'After a while, Lily came across a sparkling stream. The water was clear and cool. She sat down on a rock to enjoy her snacks. While munching on her apple, she noticed...',
    createTime: '2025-01-15T16:02:00',
    bestScore: 82,
    practiceCount: 3,
  },
  {
    id: 5,
    name: 'Script 2',
    script:
      'After a while, Lily came across a sparkling stream. The water was clear and cool. She sat down on a rock to enjoy her snacks. While munching on her apple, she noticed...',
    createTime: '2025-01-15T16:02:00',
    bestScore: 82,
    practiceCount: 3,
  },
  {
    id: 6,
    name: 'Script 1',
    script:
      'After a while, Lily came across a sparkling stream. The water was clear and cool. She sat down on a rock to enjoy her snacks. While munching on her apple, she noticed...',
    createTime: '2025-01-15T16:02:00',
    bestScore: 82,
    practiceCount: 3,
  },
  {
    id: 7,
    name: 'Script 7',
    script:
      'After a while, Lily came across a sparkling stream. The water was clear and cool. She sat down on a rock to enjoy her snacks. While munching on her apple, she noticed...',
    createTime: '2025-01-15T16:02:00',
    bestScore: 82,
    practiceCount: 3,
  },
]

export const scriptDetail = {
  id: 13,
}

const dateCurrent = new Date()
const formatDate = `yyyy-MM-dd'T'HH:mm:ss`
const dateCurrentText = format(dateCurrent, formatDate)
export const optionsScriptListFilterFormTime = [
  {
    label: '1 Week',
    data: {
      startDate: format(subWeeks(dateCurrent, 1), formatDate),
      endDate: dateCurrentText,
    },
  },
  {
    label: '2 Weeks',
    data: {
      startDate: format(subWeeks(dateCurrent, 2), formatDate),
      endDate: dateCurrentText,
    },
  },
  {
    label: '1 Month',
    data: {
      startDate: format(subMonths(dateCurrent, 1), formatDate),
      endDate: dateCurrentText,
    },
  },
  {
    label: '3 Months',
    data: {
      startDate: format(subMonths(dateCurrent, 3), formatDate),
      endDate: dateCurrentText,
    },
  },
  {
    label: 'Half Year',
    data: {
      startDate: format(subMonths(dateCurrent, 6), formatDate),
      endDate: dateCurrentText,
    },
  },
  {
    label: 'More Than Half Year',
    data: {
      startDate: null,
      endDate: format(subMonths(dateCurrent, 6), formatDate),
    },
  },
]

export const optionsScriptListFilterFormScore = [
  { label: '> 80', data: { minScore: 80, maxScore: 100 } },
  { label: '61 - 80', data: { minScore: 60, maxScore: 80 } },
  { label: '51 - 60', data: { minScore: 50, maxScore: 60 } },
  { label: '31 - 50', data: { minScore: 30, maxScore: 50 } },
  { label: '< 30', data: { minScore: -1, maxScore: 30 } },
]

export const optionsScriptListSorting = [
  {
    label: 'Newest',
    sort: { sortField: 'createTime', sortOrder: SortOrder.DESC },
  },
  {
    label: 'Oldest',
    sort: { sortField: 'createTime', sortOrder: SortOrder.ASC },
  },
]

export const optionsScriptDetailPracticeListSorting = [
  {
    label: 'Newest',
    sort: { sortField: 'practiceTime', sortOrder: SortOrder.DESC },
  },
  {
    label: 'Oldest',
    sort: { sortField: 'practiceTime', sortOrder: SortOrder.ASC },
  },
]

export const listDataTouring: Script[] = [
  {
    id: 2,
    createTime: '2025-04-10T12:14:46',
    updateTime: '2025-04-10T12:14:46',
    userId: 615,
    name: 'My Script',
    script:
      'After a while, Lily came across a sparkling stream. The water was clear and cool. She sat down on a rock to enjoy her snacks. While munching on her apple, she noticed...',
    audioUrl: 'ScriptRecording/615/eaec3cc5-02da-4ec5-82e3-8aed7a4c3171.wav',
    bestScore: 88,
    lastPractice: null,
    practices: [],
    practiceCount: 5,
  },
]

export const recordingDurationMaxMs = 1000 * 60 * 10

export const scriptReadResultsTest = [
  {
    recognized_text: 'The Atlantic raw beneath the Cliff.',
    match_method: 'fast',
    score: 85.60862865947612,
    position: 0,
    fragment: 'The Atlantic roared beneath the',
    timings: {
      write_tmp_file: 0.0006356239318847656,
      azure_recognition: 0.9976217746734619,
      total_recognition: 1.0991272926330566,
      fast_match_time: 0.041440725326538086,
      upload_file_read: 0.000047462061047554016,
      process_audio_and_match_text: 1.268454797565937,
    },
    upload_file_read_time: 0.000047462061047554016,
    process_logic_time: 1.268454797565937,
  },
  {
    recognized_text: 'Build a lighthouse on the eastern SeaWorld.',
    match_method: 'fast',
    score: 80.22893772893772,
    position: 11,
    fragment: 'lighthouse on the eastern seaboard.',
    timings: {
      write_tmp_file: 0.0006000995635986328,
      azure_recognition: 1.0131959915161133,
      total_recognition: 1.1145939826965332,
      fast_match_time: 0.04442405700683594,
      upload_file_read: 0.00004734843969345093,
      process_audio_and_match_text: 1.2773279324173927,
    },
    upload_file_read_time: 0.00004734843969345093,
    process_logic_time: 1.2773279324173927,
  },
  {
    recognized_text: 'Old Captain Henley.',
    match_method: 'fast',
    score: 78.65765765765767,
    position: 0,
    fragment: 'Old Captain Henley adjusted his',
    timings: {
      write_tmp_file: 0.0006229877471923828,
      azure_recognition: 1.4911737442016602,
      total_recognition: 1.5925910472869873,
      fast_match_time: 0.03489065170288086,
      upload_file_read: 0.00005463697016239166,
      process_audio_and_match_text: 1.7551472168415785,
    },
    upload_file_read_time: 0.00005463697016239166,
    process_logic_time: 1.7551472168415785,
  },
  {
    recognized_text: 'Guiding show is through the storm.',
    match_method: 'fast',
    score: 75.66711895070104,
    position: 14,
    fragment: 'Guiding Souls Through the Storm".',
    timings: {
      write_tmp_file: 0.0005168914794921875,
      azure_recognition: 0.9996459484100342,
      total_recognition: 1.1010355949401855,
      fast_match_time: 0.04127168655395508,
      upload_file_read: 0.00004585832357406616,
      process_audio_and_match_text: 1.2411437444388866,
    },
    upload_file_read_time: 0.00004585832357406616,
    process_logic_time: 1.2411437444388866,
  },
  {
    recognized_text: '30 years of attending this bacon.',
    match_method: 'fast',
    score: 78.9519906323185,
    position: 1,
    fragment: 'years of tending this beacon',
    timings: {
      write_tmp_file: 0.0008840560913085938,
      azure_recognition: 1.5108177661895752,
      total_recognition: 1.6126091480255127,
      fast_match_time: 0.03438377380371094,
      upload_file_read: 0.00006177090108394623,
      process_audio_and_match_text: 1.7771053668111563,
    },
    upload_file_read_time: 0.00006177090108394623,
    process_logic_time: 1.7771053668111563,
  },
  {
    recognized_text: 'Wrinkles on her beloved face.',
    match_method: 'fast',
    score: 81.15079365079364,
    position: 15,
    fragment: 'wrinkles on a beloved face.',
    timings: {
      write_tmp_file: 0.0007429122924804688,
      azure_recognition: 1.5544250011444092,
      total_recognition: 1.656092643737793,
      fast_match_time: 0.03640866279602051,
      upload_file_read: 0.00004719197750091553,
      process_audio_and_match_text: 1.7913618087768555,
    },
    upload_file_read_time: 0.00004719197750091553,
    process_logic_time: 1.7913618087768555,
  },
  {
    recognized_text: 'Create life bled into the horizon.',
    match_method: 'fast',
    score: 77.29166666666666,
    position: 2,
    fragment: 'bled into the horizon, the',
    timings: {
      write_tmp_file: 0.002284526824951172,
      azure_recognition: 1.603435754776001,
      total_recognition: 1.7064638137817383,
      fast_match_time: 0.041585683822631836,
      upload_file_read: 0.0040473900735378265,
      process_audio_and_match_text: 1.8679709006100893,
    },
    upload_file_read_time: 0.0040473900735378265,
    process_logic_time: 1.8679709006100893,
  },
  {
    recognized_text: 'When the ancient crowd work mechanism.',
    match_method: 'fast',
    score: 81.825303564434,
    position: 2,
    fragment: 'the ancient clockwork mechanism. The',
    timings: {
      write_tmp_file: 0.0007421970367431641,
      azure_recognition: 1.1440021991729736,
      total_recognition: 1.2456419467926025,
      fast_match_time: 0.03510332107543945,
      upload_file_read: 0.00006056390702724457,
      process_audio_and_match_text: 1.3892846759408712,
    },
    upload_file_read_time: 0.00006056390702724457,
    process_logic_time: 1.3892846759408712,
  },
  {
    recognized_text: 'Sudden crackle from the radio shattered his.',
    match_method: 'fast',
    score: 93.52941176470588,
    position: 54,
    fragment: 'crackle from the radio shattered his',
    timings: {
      write_tmp_file: 0.0006074905395507812,
      azure_recognition: 1.1248204708099365,
      total_recognition: 1.226233720779419,
      fast_match_time: 0.036047935485839844,
      upload_file_read: 0.00005893595516681671,
      process_audio_and_match_text: 1.3662053123116493,
    },
    upload_file_read_time: 0.00005893595516681671,
    process_logic_time: 1.3662053123116493,
  },
  {
    recognized_text: 'Exhaustion Wave had his eyelids.',
    match_method: 'fast',
    score: 65.01736111111111,
    position: 107,
    fragment: "Exhaustion weighed Henley's eyelids, but",
    timings: {
      write_tmp_file: 0.0006544589996337891,
      azure_recognition: 0.9973945617675781,
      total_recognition: 1.0987894535064697,
      fast_match_time: 0.0242462158203125,
      upload_file_read: 0.000049598515033721924,
      process_audio_and_match_text: 1.2204160299152136,
    },
    upload_file_read_time: 0.000049598515033721924,
    process_logic_time: 1.2204160299152136,
  },
  {
    recognized_text: 'He smiled at her eyes.',
    match_method: 'fast',
    score: 67.05685618729098,
    position: 0,
    fragment: 'he smiled at the horizon',
    timings: {
      write_tmp_file: 0.0005960464477539062,
      azure_recognition: 0.8610537052154541,
      total_recognition: 0.9624426364898682,
      fast_match_time: 0.005781888961791992,
      upload_file_read: 0.00005321018397808075,
      process_audio_and_match_text: 1.065582262352109,
    },
    upload_file_read_time: 0.00005321018397808075,
    process_logic_time: 1.065582262352109,
  },
]
