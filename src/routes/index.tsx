import { createFileRoute } from "@tanstack/react-router";
import { WonderloopApp, worldQuery } from "@/components/WonderloopWorld";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Wonderloop — a tiny world worth wandering" },
      { name: "description", content: "Wonderloop — a tiny digital world for daydreams, gentle creatures, kind notes, and quiet minutes." },
      { property: "og:title", content: "Wonderloop — a tiny world worth wandering" },
      { property: "og:description", content: "A tiny digital world for daydreams, gentle creatures, kind notes, and quiet minutes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(worldQuery);
    return null;
  },
  component: WonderloopApp,
});
