import {
  Badge,
  Box,
  Button,
  Container,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { IconArrowRight, IconBuildingEstate, IconMapSearch, IconStarsFilled } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { Link } from "react-router-dom";
import { catalogApi } from "../lib/api.js";
import { compactNumber, formatCurrency } from "../lib/formatters.js";
import { getBrowseCatalog, queryKeys } from "../lib/query.js";
import { UniversityCard } from "../components/EntityCards.jsx";
import { EmptyState, ErrorState, LoadingState, PageHero, SectionHeading } from "../components/SharedUI.jsx";

export const HomePage = () => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [...queryKeys.browseCatalog, "home"],
    queryFn: async () => {
      const [categories, browseData] = await Promise.all([catalogApi.getCategories(), getBrowseCatalog()]);
      return {
        categories,
        ...browseData,
      };
    },
  });

  if (isLoading) {
    return <LoadingState label="Building the campus discovery experience..." />;
  }

  if (error) {
    return <ErrorState error={error} retry={<Button onClick={() => refetch()}>Try again</Button>} />;
  }

  const featuredUniversities = data.catalog.slice(0, 6);
  const affordablePicks = [...data.catalog]
    .sort(
      (left, right) =>
        (left.cheapestFee?.normalizedAmount ?? Number.MAX_SAFE_INTEGER) -
        (right.cheapestFee?.normalizedAmount ?? Number.MAX_SAFE_INTEGER),
    )
    .slice(0, 3);
  const fieldSlides =
    data.categories.length > 0
      ? data.categories
      : [...new Set(data.catalog.flatMap((university) => university.tags))].map((field, index) => ({
          id: `${field}-${index}`,
          name: field,
          image: "",
        }));

  return (
    <Container size="xl" py="xl">
      <Stack gap="4rem">
        <PageHero
          eyebrow="Student decision platform"
          title="Find the university that fits your budget, interests, and future direction."
          description="UniScope turns university, college, department, and tuition data into a guided student journey. Browse the landscape, shortlist better options, and use your own preferences to surface the strongest academic matches."
          actions={
            <Group>
              <Button
                size="lg"
                color="gold"
                component={Link}
                to="/recommendations"
                rightSection={<IconArrowRight size={16} />}
              >
                Start matching
              </Button>
              <Button size="lg" variant="white" component={Link} to="/universities">
                Browse directory
              </Button>
            </Group>
          }
          stats={[
            { label: "Universities", value: compactNumber(data.universities.length), caption: "Across active backend records" },
            { label: "Colleges", value: compactNumber(data.colleges.length), caption: "Browse paths by campus" },
            { label: "Study fields", value: compactNumber(fieldSlides.length), caption: "Explore by interest area" },
          ]}
        >
          <Badge className="feature-sash" size="lg" color="sage">
            Editorial discovery meets recommendation logic
          </Badge>
        </PageHero>

        <Box>
          <SectionHeading
            eyebrow="Featured campuses"
            title="High-signal universities to start your shortlist"
            description="A strong opening mix of established public campuses, specialist private options, and newer national institutions."
          />

          <Swiper
            modules={[Autoplay, Pagination]}
            autoplay={{ delay: 4500 }}
            pagination={{ clickable: true }}
            spaceBetween={24}
            breakpoints={{
              0: { slidesPerView: 1.05 },
              768: { slidesPerView: 2.1 },
              1200: { slidesPerView: 3.1 },
            }}
          >
            {featuredUniversities.map((university) => (
              <SwiperSlide key={university.id}>
                <UniversityCard university={university} />
              </SwiperSlide>
            ))}
          </Swiper>
        </Box>

        <Box>
          <SectionHeading
            eyebrow="Study fields"
            title="Start with the discipline, then narrow the campus"
            description="Use category-led discovery when you already know the domain you want to study."
          />

          <Swiper
            modules={[Autoplay]}
            autoplay={{ delay: 3800 }}
            spaceBetween={20}
            breakpoints={{
              0: { slidesPerView: 1.2 },
              768: { slidesPerView: 2.4 },
              1200: { slidesPerView: 4.2 },
            }}
          >
            {fieldSlides.map((field) => (
              <SwiperSlide key={field.id}>
                <Paper className="field-slide" p="xl">
                  <Stack gap="xl" justify="space-between" h={220}>
                    <ThemeIcon size={54} radius="xl" variant="light" color="gold">
                      <IconBuildingEstate size={26} />
                    </ThemeIcon>
                    <Box>
                      <Title order={3}>{field.name}</Title>
                      <Text c="dimmed" mt="xs">
                        Move into curated university and college paths for this area.
                      </Text>
                    </Box>
                  </Stack>
                </Paper>
              </SwiperSlide>
            ))}
          </Swiper>
        </Box>

        <Box>
          <SectionHeading
            eyebrow="How it works"
            title="Three steps from exploration to a confident shortlist"
          />

          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg">
            {[
              {
                icon: IconMapSearch,
                title: "Browse the landscape",
                text: "Search universities by location, type, field mix, language, and tuition profile.",
              },
              {
                icon: IconStarsFilled,
                title: "Set your preferences",
                text: "Tell UniScope about your budget, interests, skills, and academic track preferences.",
              },
              {
                icon: IconArrowRight,
                title: "Act on the shortlist",
                text: "Review match reasons, save favorites, and inspect colleges and departments in depth.",
              },
            ].map((step) => (
              <Paper key={step.title} p="xl" className="pattern-panel">
                <Stack>
                  <ThemeIcon size={52} radius="xl" variant="light" color="sage">
                    <step.icon size={24} />
                  </ThemeIcon>
                  <Title order={3}>{step.title}</Title>
                  <Text c="dimmed">{step.text}</Text>
                </Stack>
              </Paper>
            ))}
          </SimpleGrid>
        </Box>

        <Box>
          <SectionHeading
            eyebrow="Affordable picks"
            title="Good starting points when tuition matters early"
            description="These picks float to the top because the current backend data shows lower tuition relative to the rest of the active catalog."
          />

          {affordablePicks.length ? (
            <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg">
              {affordablePicks.map((university) => (
                <Paper key={university.id} p="xl" className="pattern-panel">
                  <Stack gap="md">
                    <Group justify="space-between">
                      <Badge variant="light" color="sage">
                        {university.city}
                      </Badge>
                      <Text fw={800}>{formatCurrency(university.cheapestFee?.normalizedAmount, "EGP")}</Text>
                    </Group>
                    <Title order={3}>{university.nameEn}</Title>
                    <Text c="dimmed">{university.description}</Text>
                    <Button variant="white" component={Link} to={`/universities/${university.id}`}>
                      Explore this university
                    </Button>
                  </Stack>
                </Paper>
              ))}
            </SimpleGrid>
          ) : (
            <EmptyState
              title="Affordable picks will appear here"
              description="Once tuition data is available for more colleges, this section will surface better budget-led starting points."
            />
          )}
        </Box>

        <Paper p={{ base: "xl", md: "2.5rem" }} className="cta-band">
          <Group justify="space-between" gap="xl" align="center">
            <Stack gap="xs" maw={620}>
              <Badge variant="light" color="gold">
                Personalized matching
              </Badge>
              <Title order={2}>Ready to move from browsing to a ranked shortlist?</Title>
              <Text c="dimmed">
                Save your preferences once, then let the recommendation engine surface universities and colleges that align with your budget, field interests, skills, and career goals.
              </Text>
            </Stack>

            <Button size="lg" color="gold" component={Link} to="/recommendations">
              Open recommendation wizard
            </Button>
          </Group>
        </Paper>
      </Stack>
    </Container>
  );
};
