import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { communityQuery } from "@/components/community/community-data";

const { mockRpc, mockReportInsert, mockWishInsert, mockHasConfig } = vi.hoisted(() => ({
  mockRpc: vi.fn(),
  mockReportInsert: vi.fn(),
  mockWishInsert: vi.fn(),
  mockHasConfig: vi.fn(() => true),
}));

vi.mock("@/lib/supabase-safe", () => ({
  hasSupabaseConfig: () => mockHasConfig(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (...args: unknown[]) => mockRpc(...args),
    from: (table: string) => {
      if (table === "reports") {
        return { insert: mockReportInsert };
      }
      if (table === "wishes") {
        return { insert: mockWishInsert };
      }
      return {
        select: () => ({
          order: () => ({ limit: async () => ({ data: [], error: null }) }),
          limit: async () => ({ data: [], error: null }),
        }),
      };
    },
  },
}));

import { Community } from "@/components/community/Community";

function renderCommunityWithSeed() {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  qc.setQueryData(communityQuery.queryKey, {
    items: [
      {
        kind: "dream" as const,
        id: "dream-1",
        by: "Anonymous",
        text: "find a hidden moss garden",
        color: "moss",
        created_at: "2026-03-02T12:00:00Z",
      },
      {
        kind: "wish" as const,
        id: "wish-1",
        by: "Ari",
        text: "warm tea on every train",
        created_at: "2026-03-01T12:00:00Z",
      },
    ],
    counts: {
      "dream:dream-1": 2,
      "wish:wish-1": 0,
    },
  });

  return render(
    <QueryClientProvider client={qc}>
      <Community />
    </QueryClientProvider>,
  );
}

describe("Community rendering, reactions, reporting, and private wishes", () => {
  beforeEach(() => {
    localStorage.clear();
    mockHasConfig.mockReturnValue(true);
    mockRpc.mockReset();
    mockReportInsert.mockReset();
    mockWishInsert.mockReset();
  });

  it("renders seeded public items and handles 'I felt this' once per item", async () => {
    mockRpc.mockResolvedValue({ data: 3, error: null });
    renderCommunityWithSeed();

    expect(screen.getByText(/find a hidden moss garden/i)).toBeInTheDocument();
    expect(screen.getByText(/warm tea on every train/i)).toBeInTheDocument();

    const feelBtn = screen.getByRole("button", { name: "I felt this (2)" });
    fireEvent.click(feelBtn);

    await waitFor(() => {
      expect(mockRpc).toHaveBeenCalledWith("react_to", { _kind: "dream", _id: "dream-1" });
    });
    expect(screen.getByRole("button", { name: "You felt this (3)" })).toBeDisabled();
    expect(localStorage.getItem("wonderloop:felt")).toContain("dream:dream-1");
  });

  it("reports an item to Supabase and hides it locally", async () => {
    mockReportInsert.mockResolvedValue({ error: null });
    renderCommunityWithSeed();

    const moreButtons = screen.getAllByRole("button", { name: "More options" });
    fireEvent.click(moreButtons[0]!);
    fireEvent.click(screen.getByRole("button", { name: "Report" }));

    await waitFor(() => {
      expect(mockReportInsert).toHaveBeenCalledWith({
        item_kind: "dream",
        item_id: "dream-1",
      });
    });

    expect(screen.queryByText(/find a hidden moss garden/i)).not.toBeInTheDocument();
    expect(screen.getByText(/warm tea on every train/i)).toBeInTheDocument();
    expect(localStorage.getItem("wonderloop:community-safety")).toContain("dream:dream-1");
  });

  it("keeps Private wishes strictly in localStorage without inserting to Supabase", () => {
    renderCommunityWithSeed();

    fireEvent.change(screen.getByLabelText(/hang a wish in the square/i), {
      target: { value: "sleep early tonight" },
    });
    fireEvent.click(screen.getByRole("button", { name: /keep it/i }));

    expect(mockWishInsert).not.toHaveBeenCalled();
    expect(
      screen.getByText(/your private wish is tucked safely in this browser/i),
    ).toBeInTheDocument();
    expect(localStorage.getItem("wonderloop:private-wishes")).toContain("sleep early tonight");
    expect(screen.getByLabelText("Your private wishes")).toHaveTextContent("sleep early tonight");
  });
});
