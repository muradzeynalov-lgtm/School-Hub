import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface CharacterState {
  owned: string[];
  equipped: {
    hat: string | null;
    glasses: string | null;
    body: string | null;
    color: string | null;
  };
}

interface CharacterContextValue {
  character: CharacterState;
  own: (id: string) => void;
  equip: (slot: keyof CharacterState["equipped"], id: string | null) => void;
  isOwned: (id: string) => boolean;
  isEquipped: (id: string) => boolean;
}

const defaultState: CharacterState = {
  owned: ["grad_cap"],
  equipped: { hat: "grad_cap", glasses: null, body: null, color: null },
};

function load(): CharacterState {
  try {
    const raw = localStorage.getItem("school_tracker_character");
    return raw ? JSON.parse(raw) : defaultState;
  } catch {
    return defaultState;
  }
}

function save(state: CharacterState) {
  try {
    localStorage.setItem("school_tracker_character", JSON.stringify(state));
  } catch {}
}

const CharacterContext = createContext<CharacterContextValue>({
  character: defaultState,
  own: () => {},
  equip: () => {},
  isOwned: () => false,
  isEquipped: () => false,
});

export function CharacterProvider({ children }: { children: ReactNode }) {
  const [character, setCharacter] = useState<CharacterState>(load);

  const own = useCallback((id: string) => {
    setCharacter((prev) => {
      const next = { ...prev, owned: [...prev.owned, id] };
      save(next);
      return next;
    });
  }, []);

  const equip = useCallback((slot: keyof CharacterState["equipped"], id: string | null) => {
    setCharacter((prev) => {
      const next = { ...prev, equipped: { ...prev.equipped, [slot]: id } };
      save(next);
      return next;
    });
  }, []);

  const isOwned = useCallback((id: string) => character.owned.includes(id), [character.owned]);
  const isEquipped = useCallback(
    (id: string) => Object.values(character.equipped).includes(id),
    [character.equipped]
  );

  return (
    <CharacterContext.Provider value={{ character, own, equip, isOwned, isEquipped }}>
      {children}
    </CharacterContext.Provider>
  );
}

export function useCharacter() {
  return useContext(CharacterContext);
}
