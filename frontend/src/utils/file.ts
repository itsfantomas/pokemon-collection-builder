import { PokemonListFull } from '../types/list.types';
import { PokemonEntry } from '../types/pokemon.types';

export function downloadListAsJson(list: PokemonListFull): void {
  const jsonString = JSON.stringify(list, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${list.name.replace(/\s+/g, '_')}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function parseUploadedFile(
  file: File
): Promise<{ name?: string; pokemon: PokemonEntry[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const text = reader.result as string;
        const parsed = JSON.parse(text);

        if (!parsed || !Array.isArray(parsed.pokemon)) {
          throw new Error('Invalid file: must contain a "pokemon" array.');
        }

        for (let i = 0; i < parsed.pokemon.length; i++) {
          const entry = parsed.pokemon[i];
          if (
            typeof entry.pokemonId !== 'number' ||
            typeof entry.name !== 'string' ||
            typeof entry.species !== 'string' ||
            typeof entry.weight !== 'number'
          ) {
            throw new Error(
              `Invalid pokemon entry at index ${i}: must have pokemonId (number), name (string), species (string), weight (number).`
            );
          }
        }

        resolve({
          name: typeof parsed.name === 'string' ? parsed.name : undefined,
          pokemon: parsed.pokemon as PokemonEntry[],
        });
      } catch (err) {
        reject(
          err instanceof Error ? err : new Error('Failed to parse JSON file.')
        );
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsText(file);
  });
}
