import { AppDispatch, AppState } from '~/redux/store';
import { useSelector, TypedUseSelectorHook, useDispatch } from 'react-redux';

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<AppState> = useSelector;
