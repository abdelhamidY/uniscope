import {
  Badge,
  Button,
  Container,
  Group,
  NumberInput,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Stepper,
  TagsInput,
  Text,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useForm } from "@mantine/form";
import { IconDeviceFloppy, IconSparkles } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { RecommendationCard } from "../components/EntityCards.jsx";
import { EmptyState, ErrorState, LoadingState, PageHero, SectionHeading } from "../components/SharedUI.jsx";
import { recommendationsApi } from "../lib/api.js";
import {
  buildRecommendationPayload,
  hasRecommendationInput,
  hydrateRecommendationForm,
  recommendationFormInitialValues,
} from "../lib/recommendations.js";
import { queryKeys } from "../lib/query.js";

export const RecommendationsPage = () => {
  const queryClient = useQueryClient();
  const [activeStep, setActiveStep] = useState(0);
  const form = useForm({
    initialValues: recommendationFormInitialValues,
  });
  const profileQuery = useQuery({
    queryKey: queryKeys.recommendationProfile,
    queryFn: recommendationsApi.getProfile,
  });

  useEffect(() => {
    if (profileQuery.data) {
      form.setValues(hydrateRecommendationForm(profileQuery.data));
    }
  }, [form, profileQuery.data]);

  const saveProfileMutation = useMutation({
    mutationFn: recommendationsApi.saveProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.recommendationProfile, profile);
      notifications.show({
        color: "teal",
        title: "Preferences saved",
        message: "Your recommendation profile was updated.",
      });
    },
  });

  const resultsMutation = useMutation({
    mutationFn: recommendationsApi.getResults,
    onSuccess: (response) => {
      queryClient.setQueryData(queryKeys.recommendationProfile, response.profile);
      notifications.show({
        color: "teal",
        title: "Matches ready",
        message: `${response.results.length} recommendations were generated.`,
      });
    },
  });

  const handleSaveProfile = async () => {
    if (!hasRecommendationInput(form.values)) {
      notifications.show({
        color: "red",
        title: "Add at least one preference",
        message: "The recommendation profile needs at least one meaningful input.",
      });
      return;
    }

    await saveProfileMutation.mutateAsync(buildRecommendationPayload(form.values, { includeLimit: false }));
  };

  const handleGenerateResults = async () => {
    if (!hasRecommendationInput(form.values)) {
      notifications.show({
        color: "red",
        title: "Add at least one preference",
        message: "Fill budget, interests, location, track, or goals before generating results.",
      });
      return;
    }

    const profilePayload = buildRecommendationPayload(form.values, { includeLimit: false });
    await saveProfileMutation.mutateAsync(profilePayload);
    await resultsMutation.mutateAsync(buildRecommendationPayload(form.values));
  };

  if (profileQuery.isLoading) {
    return <LoadingState label="Loading your saved recommendation profile..." />;
  }

  if (profileQuery.error) {
    return <ErrorState error={profileQuery.error} retry={<Button onClick={() => profileQuery.refetch()}>Retry</Button>} />;
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="2rem">
        <PageHero
          eyebrow="Recommendation wizard"
          title="Turn your preferences into a ranked shortlist."
          description="This flow saves your recommendation profile, then calls the backend ranking engine to score colleges against budget, field interests, skills, goals, location, and education track."
          stats={[
            { label: "Saved profile", value: profileQuery.data ? "Loaded" : "New", caption: "Pulled from the backend profile endpoint" },
            { label: "Maximum results", value: form.values.limit, caption: "Current result limit" },
            { label: "Recommendation fields", value: 6, caption: "Mapped directly from the backend schema" },
          ]}
        />

        <Paper p="xl" className="pattern-panel">
          <Stack gap="xl">
            <Group justify="space-between">
              <Stack gap={4}>
                <Title order={2}>Preference builder</Title>
                <Text c="dimmed">
                  Move through the steps, save your profile, then generate ranked recommendations.
                </Text>
              </Stack>
              <Badge variant="light" color="gold">
                Auth protected
              </Badge>
            </Group>

            <Stepper active={activeStep} onStepClick={setActiveStep} allowNextStepsSelect>
              <Stepper.Step label="Budget" description="Cost and track">
                <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md" mt="lg">
                  <NumberInput
                    label="Budget amount"
                    min={0}
                    placeholder="70000"
                    value={form.values.budgetAmount}
                    onChange={(value) => form.setFieldValue("budgetAmount", value)}
                  />
                  <Select
                    label="Currency"
                    data={[
                      { value: "EGP", label: "EGP" },
                      { value: "USD", label: "USD" },
                    ]}
                    value={form.values.budgetCurrency}
                    onChange={(value) => form.setFieldValue("budgetCurrency", value || "EGP")}
                  />
                  <Select
                    label="Education track"
                    placeholder="Choose a track"
                    data={[
                      { value: "public", label: "Public" },
                      { value: "private", label: "Private" },
                      { value: "national", label: "National" },
                      { value: "institute", label: "Institute" },
                    ]}
                    clearable
                    value={form.values.educationTrack}
                    onChange={(value) => form.setFieldValue("educationTrack", value || "")}
                  />
                </SimpleGrid>
              </Stepper.Step>
              <Stepper.Step label="Interests" description="Fields and skills">
                <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md" mt="lg">
                  <TagsInput
                    label="Preferred study fields"
                    placeholder="engineering, business, technology"
                    value={form.values.preferredFields}
                    onChange={(value) => form.setFieldValue("preferredFields", value)}
                  />
                  <TagsInput
                    label="Skills or strengths"
                    placeholder="problem solving, programming"
                    value={form.values.skills}
                    onChange={(value) => form.setFieldValue("skills", value)}
                  />
                  <TagsInput
                    label="Career goals"
                    placeholder="software engineer, architect"
                    value={form.values.careerGoals}
                    onChange={(value) => form.setFieldValue("careerGoals", value)}
                  />
                  <TagsInput
                    label="Preferred locations"
                    placeholder="giza, new cairo"
                    value={form.values.preferredLocations}
                    onChange={(value) => form.setFieldValue("preferredLocations", value)}
                  />
                </SimpleGrid>
              </Stepper.Step>
              <Stepper.Step label="Generate" description="Limit and review">
                <Stack gap="md" mt="lg">
                  <NumberInput
                    label="Result limit"
                    min={1}
                    max={10}
                    value={form.values.limit}
                    onChange={(value) => form.setFieldValue("limit", value || 6)}
                  />
                  <Text c="dimmed">
                    The backend accepts up to 50 results. The UI keeps the default experience tighter so the shortlist stays readable.
                  </Text>
                </Stack>
              </Stepper.Step>
            </Stepper>

            <Group justify="space-between">
              <Group>
                <Button
                  variant="default"
                  disabled={activeStep === 0}
                  onClick={() => setActiveStep((current) => Math.max(0, current - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="light"
                  disabled={activeStep === 2}
                  onClick={() => setActiveStep((current) => Math.min(2, current + 1))}
                >
                  Next
                </Button>
              </Group>
              <Group>
                <Button
                  variant="subtle"
                  leftSection={<IconDeviceFloppy size={16} />}
                  loading={saveProfileMutation.isPending}
                  onClick={handleSaveProfile}
                >
                  Save profile
                </Button>
                <Button
                  color="gold"
                  leftSection={<IconSparkles size={16} />}
                  loading={resultsMutation.isPending}
                  onClick={handleGenerateResults}
                >
                  Find matches
                </Button>
              </Group>
            </Group>
          </Stack>
        </Paper>

        <SectionHeading
          eyebrow="Results"
          title="Ranked recommendations"
          description="Each result shows the college, its parent university, tuition status, matched departments, and the strongest reasons it surfaced."
        />

        {resultsMutation.data?.results?.length ? (
          <Stack gap="lg">
            {resultsMutation.data.results.map((recommendation) => (
              <RecommendationCard
                key={`${recommendation.university.id}-${recommendation.college.id}`}
                recommendation={recommendation}
              />
            ))}
          </Stack>
        ) : (
          <EmptyState
            title="No recommendations yet"
            description="Save a few preferences, then run the wizard to generate ranked college matches."
          />
        )}
      </Stack>
    </Container>
  );
};
