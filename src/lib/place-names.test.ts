import { describe, expect, it } from "vitest";
import { fixPlaceName } from "@/lib/place-names";

describe("fixPlaceName", () => {
  it("puts the accents back in BSN's arena names", () => {
    expect(fixPlaceName("Auditorio Juan Pachin Vicens")).toBe("Auditorio Juan Pachín Vicéns");
    expect(fixPlaceName("Coliseo Arquelio Torres Ramirez")).toBe("Coliseo Arquelio Torres Ramírez");
    expect(fixPlaceName("Palacio de Recreacion y Deportes")).toBe("Palacio de Recreación y Deportes");
    expect(fixPlaceName("Coliseo Ruben Rodriguez")).toBe("Coliseo Rubén Rodríguez");
  });
  it("leaves correct names, other words and empty values alone", () => {
    expect(fixPlaceName("Auditorio Juan Pachín Vicéns")).toBe("Auditorio Juan Pachín Vicéns");
    expect(fixPlaceName("Coliseo Manuel Petaca Iguina")).toBe("Coliseo Manuel Petaca Iguina");
    expect(fixPlaceName("Rubenstein Arena")).toBe("Rubenstein Arena");
    expect(fixPlaceName(null)).toBeNull();
  });
});
