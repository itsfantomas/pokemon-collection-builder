import { useReducer, useCallback } from 'react';
import { PokemonEntry } from '../types/pokemon.types';
import { ValidationResult, validateList } from '../utils/validation';

interface ListBuilderState {
  name: string;
  selectedPokemon: PokemonEntry[];
  validation: ValidationResult;
}

type ListBuilderAction =
  | { type: 'ADD_POKEMON'; payload: PokemonEntry }
  | { type: 'REMOVE_POKEMON'; payload: number }
  | { type: 'SET_NAME'; payload: string }
  | { type: 'LOAD_FROM_FILE'; payload: { name?: string; pokemon: PokemonEntry[] } }
  | { type: 'RESET' };

const initialValidation: ValidationResult = {
  uniqueSpeciesCount: 0,
  totalWeight: 0,
  errors: [],
  isValid: false,
};

const initialState: ListBuilderState = {
  name: '',
  selectedPokemon: [],
  validation: initialValidation,
};

function reducer(
  state: ListBuilderState,
  action: ListBuilderAction
): ListBuilderState {
  let nextPokemon: PokemonEntry[];

  switch (action.type) {
    case 'ADD_POKEMON': {
      const alreadyExists = state.selectedPokemon.some(
        (p) => p.pokemonId === action.payload.pokemonId
      );
      if (alreadyExists) return state;
      nextPokemon = [...state.selectedPokemon, action.payload];
      return {
        ...state,
        selectedPokemon: nextPokemon,
        validation: validateList(nextPokemon),
      };
    }
    case 'REMOVE_POKEMON': {
      nextPokemon = state.selectedPokemon.filter(
        (p) => p.pokemonId !== action.payload
      );
      return {
        ...state,
        selectedPokemon: nextPokemon,
        validation: validateList(nextPokemon),
      };
    }
    case 'SET_NAME':
      return { ...state, name: action.payload };
    case 'LOAD_FROM_FILE': {
      nextPokemon = action.payload.pokemon;
      return {
        ...state,
        name: action.payload.name || state.name,
        selectedPokemon: nextPokemon,
        validation: validateList(nextPokemon),
      };
    }
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function useListBuilder() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const addPokemon = useCallback((pokemon: PokemonEntry) => {
    dispatch({ type: 'ADD_POKEMON', payload: pokemon });
  }, []);

  const removePokemon = useCallback((pokemonId: number) => {
    dispatch({ type: 'REMOVE_POKEMON', payload: pokemonId });
  }, []);

  const setName = useCallback((name: string) => {
    dispatch({ type: 'SET_NAME', payload: name });
  }, []);

  const loadFromFile = useCallback(
    (data: { name?: string; pokemon: PokemonEntry[] }) => {
      dispatch({ type: 'LOAD_FROM_FILE', payload: data });
    },
    []
  );

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const isSelected = useCallback(
    (pokemonId: number) => {
      return state.selectedPokemon.some((p) => p.pokemonId === pokemonId);
    },
    [state.selectedPokemon]
  );

  return {
    state,
    addPokemon,
    removePokemon,
    setName,
    loadFromFile,
    reset,
    isSelected,
  };
}
