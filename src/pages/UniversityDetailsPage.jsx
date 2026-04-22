import { Anchor, Badge, Button, Container, Group, Paper, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { IconExternalLink, IconMapPin, IconSchool } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { CollegeCard, FavoriteToggleButton } from "../components/EntityCards.jsx";
import { ErrorState, LoadingState, PageHero, SectionHeading } from "../components/SharedUI.jsx";
import { formatAffordability, formatCurrency, formatUniversityType } from "../lib/formatters.js";
import { getUniversityPageData, queryKeys } from "../lib/query.js";

export const UniversityDetailsPage = () => {
  const { id } = useParams();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.university(id),
    queryFn: () => getUniversityPageData(id),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return <LoadingState label="Loading university details..." />;
  }

  if (error) {
    return <ErrorState error={error} retry={<Button onClick={() => refetch()}>Reload</Button>} />;
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="2.5rem">
        <PageHero
          eyebrow="University profile"
          title={data.nameEn}
          description={data.description}
          actions={
            <Group>
              <Button variant="white" component={Link} to="/universities">
                Back to directory
              </Button>
              <FavoriteToggleButton targetType="university" target={data} variant="light" />
            </Group>
          }
          stats={[
            { label: "Type", value: formatUniversityType(data.type), caption: data.accreditationStatus },
            { label: "City", value: data.city, caption: data.address },
            {
              label: "Lowest tuition",
              value: formatCurrency(data.cheapestFee?.normalizedAmount, "EGP"),
              caption: formatAffordability(data.affordabilityBand),
            },
          ]}
        >
          <Group gap="xs">
            <Badge variant="light" color="gold">
              Established {data.establishedYear}
            </Badge>
            <Badge variant="light" color="sage">
              {data.collegeCount} colleges
            </Badge>
            <Badge variant="light" color="ink">
              {data.languages.join(", ") || "Languages pending"}
            </Badge>
          </Group>
        </PageHero>

        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg">
          <Paper p="xl" className="pattern-panel">
            <Group gap="sm">
              <IconMapPin size={18} />
              <Title order={4}>Location</Title>
            </Group>
            <Text mt="sm" c="dimmed">
              {data.address}
            </Text>
          </Paper>
          <Paper p="xl" className="pattern-panel">
            <Group gap="sm">
              <IconSchool size={18} />
              <Title order={4}>Academic mix</Title>
            </Group>
            <Text mt="sm" c="dimmed">
              {data.categories.length ? data.categories.join(", ") : "Category details will appear as colleges are added."}
            </Text>
          </Paper>
          <Paper p="xl" className="pattern-panel">
            <Group gap="sm">
              <IconExternalLink size={18} />
              <Title order={4}>Official website</Title>
            </Group>
            <Anchor href={data.website} target="_blank" rel="noreferrer" mt="sm">
              Visit {data.website}
            </Anchor>
          </Paper>
        </SimpleGrid>

        <div>
          <SectionHeading
            eyebrow="Colleges"
            title="Browse colleges inside this university"
            description="Each card is enriched with the current tuition floor from the global tuition records."
          />

          <Swiper
            spaceBetween={24}
            breakpoints={{
              0: { slidesPerView: 1.05 },
              768: { slidesPerView: 1.6 },
              1200: { slidesPerView: 2.2 },
            }}
          >
            {data.colleges.map((college) => (
              <SwiperSlide key={college.id}>
                <CollegeCard college={college} universityName={data.nameEn} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </Stack>
    </Container>
  );
};
