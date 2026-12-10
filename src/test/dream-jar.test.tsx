import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Dream } from "@/lib/types";

const { mockInsert, mockHasConfig } = vi.hoisted(() => ({
  mockInsert: vi.fn(),
  mockHasConfig: vi.fn(() => false),
}));

vi.mock("@/lib/supabase-safe", () => ({
  hasSupabaseConfig: () => mockHasConfig(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: mockInsert,
    }),
  },
}));

import { DreamJar } from "@/components/DreamJar";

const sampleDreams: Dream[] = [
  {
    id: "d-anon",
    name: "SecretPerson",
    name_shared: false,
    message: "open a bakery for owls",
    color: "terra",
    created_at: "2026-03-01T10:00:00Z",
  },
  {
    id: "d-named",
    name: "Rabiya",
    name_shared: true,
    message: "plant a tiny orchard",
    color: "moss",
    created_at: "2026-03-02T10:00:00Z",
  },
  {
    id: "d-third",
    name: "Mina",
    name_shared: true,
    message: "sail a paper boat down the creek",
    color: "sky",
    created_at: "2026-03-03T10:00:00Z",
  },
];

describe("DreamJar glass jar, browsing, privacy, and reduced motion", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("reduced");
    mockInsert.mockReset();
    mockHasConfig.mockReturnValue(false);
  });

  it("renders multiple folded wish slips inside the glass jar and respects name_shared", () => {
    render(<DreamJar dreams={sampleDreams} dbAvailable={true} />);

    expect(screen.getByText(/wishes inside: 3/i)).toBeInTheDocument();
    const jarList = screen.getByLabelText("Wishes inside the jar");
    const slips = within(jarList).getAllByRole("button");
    expect(slips).toHaveLength(3);

    expect(
      within(jarList).getByRole("button", {
        name: /Dream from Anonymous: open a bakery for owls/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/SecretPerson/)).not.toBeInTheDocument();
    expect(
      within(jarList).getByRole("button", { name: /Dream from Rabiya: plant a tiny orchard/i }),
    ).toBeInTheDocument();
  });

  it("opens the tapped wish slip, lets visitors browse another wish, and closes back to the jar", () => {
    render(<DreamJar dreams={sampleDreams} dbAvailable={true} />);

    fireEvent.click(
      screen.getByRole("button", { name: /Dream from Anonymous: open a bakery for owls/i }),
    );
    const region = screen.getByRole("region", { name: "Selected dream" });
    expect(region).toHaveTextContent("open a bakery for owls");
    expect(region).toHaveTextContent("— Anonymous");

    // Browse to the next wish in the jar
    fireEvent.click(within(region).getByRole("button", { name: /another wish/i }));
    const nextRegion = screen.getByRole("region", { name: "Selected dream" });
    expect(nextRegion).toHaveTextContent("plant a tiny orchard");
    expect(nextRegion).toHaveTextContent("— Rabiya");

    // Browse once more to read a third wish
    fireEvent.click(within(nextRegion).getByRole("button", { name: /another wish/i }));
    expect(screen.getByRole("region", { name: "Selected dream" })).toHaveTextContent(
      "sail a paper boat down the creek",
    );

    // Close / tuck back into jar
    fireEvent.click(screen.getByRole("button", { name: "Close dream note" }));
    expect(screen.queryByRole("region", { name: "Selected dream" })).not.toBeInTheDocument();
  });

  it("keeps Private dreams strictly in localStorage and never places them inside the public jar", () => {
    mockHasConfig.mockReturnValue(true);
    render(<DreamJar dreams={sampleDreams} dbAvailable={true} />);

    fireEvent.change(screen.getByLabelText(/write your dream/i), {
      target: { value: "learn to sail a paper boat" },
    });
    fireEvent.click(screen.getByRole("button", { name: /keep in my jar/i }));

    expect(mockInsert).not.toHaveBeenCalled();
    expect(screen.getByText(/tucked privately into your browser/i)).toBeInTheDocument();
    expect(localStorage.getItem("wonderloop:private-dreams")).toContain(
      "learn to sail a paper boat",
    );

    // Public jar count and slips remain strictly public (3), never mixing in the private dream
    expect(screen.getByText(/wishes inside: 3/i)).toBeInTheDocument();
    const jarList = screen.getByLabelText("Wishes inside the jar");
    expect(
      within(jarList).queryByRole("button", { name: /learn to sail a paper boat/i }),
    ).not.toBeInTheDocument();

    // Private pocket shows it separately in the browser
    const pocket = screen.getByLabelText("Your private dreams");
    expect(within(pocket).getByText(/learn to sail a paper boat/i)).toBeInTheDocument();
  });

  it("adds a newly submitted Public dream as a new folded slip inside the jar", async () => {
    mockHasConfig.mockReturnValue(true);
    mockInsert.mockImplementation(
      (payload: { name: string; name_shared: boolean; message: string; color: string }) => ({
        select: () => ({
          single: async () => ({
            data: {
              id: "d-new",
              name: payload.name,
              name_shared: payload.name_shared,
              message: payload.message,
              color: payload.color,
              created_at: "2026-03-03T10:00:00Z",
            },
            error: null,
          }),
        }),
      }),
    );

    render(<DreamJar dreams={sampleDreams} dbAvailable={true} />);
    expect(screen.getByText(/wishes inside: 3/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/write your dream/i), {
      target: { value: "build a treehouse library" },
    });
    fireEvent.click(screen.getByRole("radio", { name: /Public/i }));
    fireEvent.click(screen.getByLabelText(/show my name/i));
    fireEvent.change(screen.getByLabelText(/Name to show \(dream\)/i), {
      target: { value: "Mina" },
    });
    fireEvent.click(screen.getByRole("button", { name: /share to the jar/i }));

    await waitFor(() => {
      expect(mockInsert).toHaveBeenCalledWith({
        name: "Mina",
        name_shared: true,
        message: "build a treehouse library",
        color: "terra",
      });
    });

    expect(screen.getByText(/dropped into the shared jar/i)).toBeInTheDocument();
    expect(screen.getByText(/wishes inside: 4/i)).toBeInTheDocument();
    const jarList = screen.getByLabelText("Wishes inside the jar");
    expect(
      within(jarList).getByRole("button", {
        name: /Dream from Mina: build a treehouse library/i,
      }),
    ).toBeInTheDocument();
  });

  it("shows an encouraging empty jar message when there are no public wishes yet", () => {
    render(<DreamJar dreams={[]} dbAvailable={true} />);

    expect(screen.getByText(/wishes inside: 0/i)).toBeInTheDocument();
    expect(screen.getByText(/the jar is waiting for its first wish/i)).toBeInTheDocument();
  });

  it("respects reduced-motion preferences on slips, jar nudge, and opened note", () => {
    document.documentElement.classList.add("reduced");
    render(<DreamJar dreams={sampleDreams} dbAvailable={true} />);

    const slip = screen.getByRole("button", {
      name: /Dream from Anonymous: open a bakery for owls/i,
    });
    expect(slip.className).not.toContain("anim-sway");
    expect(slip.className).not.toContain("anim-bob");

    fireEvent.click(slip);
    const region = screen.getByRole("region", { name: "Selected dream" });
    expect(region.className).not.toContain("anim-pop-in");
  });
});
