import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
// Make sure this path points exactly to your store.ts file
import type { RootState, AppDispatch } from "../store"; 

// Explicitly typing the return value of the hook
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;