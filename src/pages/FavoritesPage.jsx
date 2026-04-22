import { Button, Container, SimpleGrid, Stack } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { CollegeCard, UniversityCard } from "../components/EntityCards.jsx";
import { EmptyState, ErrorState, LoadingState, PageHero, SectionHeading } from "../components/SharedUI.jsx";
import { favoritesApi, catalogApi } from "../lib/api.js";
import { enrichFavorites } from "../lib/catalog.js";
import { queryKeys } from "../lib/query.js";

export const FavoritesPage = () => {
  const favoritesQuery = useQuery({
    queryKey: queryKeys.favorites,
    queryFn: favoritesApi.getFavorites,
  });
  const universitiesQuery = useQuery({
    queryKey: ["universities", "supporting-favorites"],
    queryFn: catalogApi.getUniversities,
  });

  if (favoritesQuery.isLoading || universitiesQuery.isLoading) {
    return <LoadingState label="Loading your saved shortlist..." />;
  }

  if (favoritesQuery.error || universitiesQuery.error) {
    return (
      <ErrorState
        error={favoritesQuery.error || universitiesQuery.error}
        retry={
          <Button
            onClick={() => {
              favoritesQuery.refetch();
              universitiesQuery.refetch();
            }}
          >
            Retry
          </Button>
        }
      />
    );
  }

  const favorites = enrichFavorites(favoritesQuery.data, universitiesQuery.data);
  const universityFavorites = favorites.filter((favorite) => favorite.university);
  const collegeFavorites = favorites.filter((favorite) => favorite.college);

  return (
    <Container size="xl" py="xl">
      <Stack gap="2rem">
        <PageHero
          eyebrow="Saved shortlist"
          title="Keep the universities and colleges that deserve a second look."
          description="Favorites make it easier to build a working shortlist while you move between browsing and personalized recommendations."
          stats={[
            { label: "Saved items", value: favorites.length, caption: "Across universities and colleges" },
            { label: "Universities", value: universityFavorites.length, caption: "Saved campus profiles" },
            { label: "Colleges", value: collegeFavorites.length, caption: "Saved academic paths" },
          ]}
        />

        {!favorites.length ? (
          <EmptyState
            title="Your shortlist is empty"
            description="Save universities or colleges from the directory, detail pages, or recommendation results to keep them here."
          />
        ) : null}

        {universityFavorites.length ? (
          <div>
            <SectionHeading eyebrow="Universities" title="Saved campuses" />
            <SimpleGrid cols={{ base: 1, md: 2, xl: 3 }} spacing="lg">
              {universityFavorites.map((favorite) => (
                <UniversityCard
                  key={favorite.id}
                  university={{
                    ...favorite.university,
                    collegeCount: favorite.university.colleges?.length || 0,
                    tags: [],
                    cheapestFee: null,
                    affordabilityBand: "unknown",
                  }}
                />
              ))}
            </SimpleGrid>
          </div>
        ) : null}

        {collegeFavorites.length ? (
          <div>
            <SectionHeading eyebrow="Colleges" title="Saved academic paths" />
            <SimpleGrid cols={{ base: 1, md: 2, xl: 3 }} spacing="lg">
              {collegeFavorites.map((favorite) => (
                <CollegeCard
                  key={favorite.id}
                  college={{
                    ...favorite.college,
                    cheapestFee: null,
                  }}
                  universityName={favorite.relatedUniversity?.nameEn}
                />
              ))}
            </SimpleGrid>
          </div>
        ) : null}
      </Stack>
    </Container>
  );
};
