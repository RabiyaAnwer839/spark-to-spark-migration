import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { Suspense } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase-safe", () => ({
  hasSupabaseConfig: () => false,
}));

import { DiscoverMap } from "@/components/DiscoverMap";
import { ExploreSection } from "@/components/ExploreSection";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WonderloopApp, worldQuery } from "@/components/WonderloopWorld";

describe("Navigation, Discover Map, and graceful offline boot", () => {
  it("worldQuery resolves safely when Supabase credentials are missing", async () => {
    const qc = new QueryClient();
    const res = await qc.fetchQuery(worldQuery);
    expect(res).toEqual({
      dreams: [],
      notes: [],
      pets: {},
      dbAvailable: false,
    });
  });

  it("DiscoverMap, ExploreSection, Header, and Footer point to real destinations", () => {
    const { container } = render(
      <>
        <Header
          highContrast={false}
          onToggleContrast={() => {}}
          reduced={false}
          onToggleReduced={() => {}}
        />
        <DiscoverMap />
        <ExploreSection />
        <Footer />
      </>,
    );

    const mapHrefs = Array.from(container.querySelectorAll("#discover a[href^='#']"), (el) =>
      el.getAttribute("href"),
    );
    expect(mapHrefs).toEqual(["#dreams", "#games", "#studio", "#community", "#explore", "#quiet"]);

    const exploreHrefs = Array.from(container.querySelectorAll("#explore a[href^='#']"), (el) =>
      el.getAttribute("href"),
    );
    expect(exploreHrefs).toEqual([
      "#community",
      "#games",
      "#studio",
      "#dreams",
      "#community",
      "#kindness",
      "#creatures",
      "#quiet",
    ]);

    expect(container.querySelector("header a[href='#community']")).toBeInTheDocument();
    expect(container.querySelector("footer a[href='#community']")).toBeInTheDocument();
    expect(container.querySelector("footer a[href='#explore']")).toBeInTheDocument();
  });

  it("renders WonderloopApp offline without crashing and mounts Community and Explore targets", async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(worldQuery.queryKey, {
      dreams: [],
      notes: [],
      pets: {},
      dbAvailable: false,
    });

    const { container } = render(
      <QueryClientProvider client={qc}>
        <Suspense fallback={null}>
          <WonderloopApp />
        </Suspense>
      </QueryClientProvider>,
    );

    expect(await screen.findByLabelText("Community")).toBeInTheDocument();
    for (const id of [
      "dreams",
      "games",
      "studio",
      "community",
      "explore",
      "creatures",
      "kindness",
      "quiet",
    ]) {
      expect(container.querySelector(`#${id}`)).toBeInTheDocument();
    }
    expect(container.querySelector("a[href='#studio']")?.textContent).toMatch(/make something/i);
    expect(screen.getByRole("button", { name: /surprise me/i })).toBeInTheDocument();
  });
});
