import { Button, Container, Group, Paper, Select, SimpleGrid, Stack, Text, TextInput } from "@mantine/core";
import { IconAdjustmentsHorizontal, IconSearch, IconX } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UniversityCard } from "../components/EntityCards.jsx";
import { EmptyState, ErrorState, LoadingState, PageHero } from "../components/SharedUI.jsx";
import { filterUniversities, sortUniversities } from "../lib/catalog.js";
import { getBrowseCatalog, queryKeys } from "../lib/query.js";

const initialFilters = {
  search: "",
  type: "",
  city: "",
  category: "",
  language: "",
  affordability: "",
  sort: "relevance",
};

export const UniversitiesPage = () => {
  const [filters, setFilters] = useState(initialFilters);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.browseCatalog,
    queryFn: getBrowseCatalog,
  });

  const filterOptions = useMemo(() => {
    if (!data) {
      return {
        cities: [],
        categories: [],
        languages: [],
      };
    }

    return {
      cities: [...new Set(data.catalog.map((item) => item.city).filter(Boolean))].sort(),
      categories: [...new Set(data.catalog.flatMap((item) => item.categories))].sort(),
      languages: [...new Set(data.catalog.flatMap((item) => item.languages))].sort(),
    };
  }, [data]);

  const filteredUniversities = useMemo(() => {
    if (!data) {
      return [];
    }

    return sortUniversities(filterUniversities(data.catalog, filters), filters.sort);
  }, [data, filters]);

  if (isLoading) {
    return <LoadingState label="Loading the university directory..." />;
  }

  if (error) {
    return <ErrorState error={error} retry={<Button onClick={() => refetch()}>Retry</Button>} />;
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="2rem">
        <PageHero
          eyebrow="University directory"
          title="Filter the full academic landscape before you commit to a shortlist."
          description="The directory joins current university, college, and tuition records into one browseable view. Tune the list by type, city, field mix, language, and affordability."
          stats={[
            { label: "Visible universities", value: filteredUniversities.length, caption: "After your current filters" },
            { label: "Cities", value: filterOptions.cities.length, caption: "Across the active catalog" },
            { label: "Study categories", value: filterOptions.categories.length, caption: "Derived from colleges" },
          ]}
        />

        <Paper p="xl" className="pattern-panel">
          <Stack gap="md">
            <Group gap="xs">
              <IconAdjustmentsHorizontal size={18} />
              <Text fw={700}>Filter the directory</Text>
            </Group>

            <SimpleGrid cols={{ base: 1, md: 2, xl: 4 }} spacing="md">
              <TextInput
                label="Search"
                leftSection={<IconSearch size={16} />}
                placeholder="Search by name, city, or field"
                value={filters.search}
                onChange={(event) => setFilters((current) => ({ ...current, search: event.currentTarget.value }))}
              />
              <Select
                label="University type"
                placeholder="All types"
                data={[
                  { value: "public", label: "Public" },
                  { value: "private", label: "Private" },
                  { value: "national", label: "National" },
                  { value: "institute", label: "Institute" },
                ]}
                value={filters.type}
                onChange={(value) => setFilters((current) => ({ ...current, type: value || "" }))}
                clearable
              />
              <Select
                label="City"
                placeholder="All cities"
                data={filterOptions.cities.map((city) => ({ value: city, label: city }))}
                value={filters.city}
                onChange={(value) => setFilters((current) => ({ ...current, city: value || "" }))}
                clearable
              />
              <Select
                label="Field"
                placeholder="All fields"
                data={filterOptions.categories.map((category) => ({ value: category, label: category }))}
                value={filters.category}
                onChange={(value) => setFilters((current) => ({ ...current, category: value || "" }))}
                clearable
              />
              <Select
                label="Teaching language"
                placeholder="Any language"
                data={filterOptions.languages.map((language) => ({ value: language, label: language }))}
                value={filters.language}
                onChange={(value) => setFilters((current) => ({ ...current, language: value || "" }))}
                clearable
              />
              <Select
                label="Affordability"
                placeholder="Any budget band"
                data={[
                  { value: "affordable", label: "Affordable" },
                  { value: "moderate", label: "Moderate" },
                  { value: "premium", label: "Premium" },
                  { value: "unknown", label: "Fee unavailable" },
                ]}
                value={filters.affordability}
                onChange={(value) => setFilters((current) => ({ ...current, affordability: value || "" }))}
                clearable
              />
              <Select
                label="Sort"
                data={[
                  { value: "relevance", label: "Relevance" },
                  { value: "name", label: "Name" },
                  { value: "tuition", label: "Lowest tuition" },
                  { value: "established", label: "Oldest first" },
                ]}
                value={filters.sort}
                onChange={(value) => setFilters((current) => ({ ...current, sort: value || "relevance" }))}
              />
            </SimpleGrid>

            <Group justify="space-between">
              <Text c="dimmed">{filteredUniversities.length} universities match your filters.</Text>
              <Button
                variant="subtle"
                color="gray"
                leftSection={<IconX size={16} />}
                onClick={() => setFilters(initialFilters)}
              >
                Reset filters
              </Button>
            </Group>
          </Stack>
        </Paper>

        {filteredUniversities.length ? (
          <SimpleGrid cols={{ base: 1, md: 2, xl: 3 }} spacing="lg">
            {filteredUniversities.map((university) => (
              <UniversityCard key={university.id} university={university} />
            ))}
          </SimpleGrid>
        ) : (
          <EmptyState
            title="No universities match these filters"
            description="Widen the search, clear one or two filters, or search by a different field or city."
            action={
              <Button onClick={() => setFilters(initialFilters)}>
                Clear filters
              </Button>
            }
          />
        )}
      </Stack>
    </Container>
  );
};
