import { Badge, Button, Container, Group, Paper, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { FavoriteToggleButton } from "../components/EntityCards.jsx";
import { ErrorState, LoadingState, PageHero, SectionHeading } from "../components/SharedUI.jsx";
import { formatCurrency, formatDemand, formatTag } from "../lib/formatters.js";
import { getCollegePageData, queryKeys } from "../lib/query.js";

export const CollegeDetailsPage = () => {
  const { id } = useParams();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.college(id),
    queryFn: () => getCollegePageData(id),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return <LoadingState label="Loading college details..." />;
  }

  if (error) {
    return <ErrorState error={error} retry={<Button onClick={() => refetch()}>Reload</Button>} />;
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="2.5rem">
        <PageHero
          eyebrow={data.university.nameEn}
          title={data.nameEn}
          description={data.description}
          actions={
            <Group>
              <Button variant="white" component={Link} to={`/universities/${data.university.id}`}>
                View university
              </Button>
              <FavoriteToggleButton targetType="college" target={data} variant="light" />
            </Group>
          }
          stats={[
            { label: "Category", value: formatTag(data.category), caption: data.language },
            { label: "Duration", value: `${data.durationYears} years`, caption: data.hasCreditHours ? "Credit hours" : "Standard track" },
            { label: "Lowest tuition", value: formatCurrency(data.cheapestFee?.normalizedAmount, "EGP"), caption: data.cheapestFee?.academicYear || "No tuition year" },
          ]}
        />

        <SectionHeading
          eyebrow="Tuition"
          title="Current tuition records"
          description="The backend can hold multiple tuition entries per college. UniScope surfaces them all, while highlighting the current lowest published amount."
        />
        <SimpleGrid cols={{ base: 1, md: 2, xl: 3 }} spacing="lg">
          {data.tuitionFees.map((fee) => (
            <Paper key={fee.id} p="xl" className="pattern-panel">
              <Stack gap="sm">
                <Badge variant="light" color="gold">
                  {fee.academicYear}
                </Badge>
                <Title order={3}>{formatCurrency(fee.feeAmount, fee.currency)}</Title>
                <Text c="dimmed">{fee.notes}</Text>
              </Stack>
            </Paper>
          ))}
        </SimpleGrid>

        <SectionHeading
          eyebrow="Departments"
          title="What you can study here"
          description="Department cards surface demand, tags, and career summaries from the existing backend records."
        />
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          {data.departments.map((department) => (
            <Paper key={department.id} p="xl" className="entity-card">
              <Stack gap="md">
                <Group justify="space-between" align="start">
                  <Stack gap={2}>
                    <Title order={3}>{department.nameEn}</Title>
                    <Text size="sm" c="dimmed">
                      {department.nameAr}
                    </Text>
                  </Stack>
                  <Badge variant="light" color="sage">
                    {formatDemand(department.marketDemandScore)}
                  </Badge>
                </Group>
                <Text c="dimmed">{department.description}</Text>
                <Text>{department.careerSummary}</Text>
                <Group gap="xs">
                  {department.tags.map((tag) => (
                    <Badge key={tag} variant="dot" color="gold">
                      {formatTag(tag)}
                    </Badge>
                  ))}
                </Group>
              </Stack>
            </Paper>
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
};
