import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Group,
  List,
  Paper,
  RingProgress,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import {
  IconArrowRight,
  IconHeart,
  IconHeartFilled,
  IconMapPin,
  IconSchool,
  IconStars,
  IconWallet,
} from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { favoritesApi } from "../lib/api.js";
import { formatAffordability, formatCurrency, formatDemand, formatTag, formatUniversityType } from "../lib/formatters.js";
import { queryKeys } from "../lib/query.js";
import { storePostAuthRedirect } from "../lib/auth.js";
import { useAuth } from "../providers/AuthProvider.jsx";

const hasFavoriteMatch = (favorite, targetType, targetId) =>
  (targetType === "university" && favorite.university?.id === targetId) ||
  (targetType === "college" && favorite.college?.id === targetId);

const buildOptimisticFavorite = ({ targetType, target }) => ({
  id: `optimistic-${targetType}-${target.id}`,
  targetType,
  university: targetType === "university" ? target : null,
  college: targetType === "college" ? target : null,
});

export const FavoriteToggleButton = ({ targetType, target, variant = "subtle" }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { data: favorites = [] } = useQuery({
    queryKey: queryKeys.favorites,
    queryFn: favoritesApi.getFavorites,
    enabled: isAuthenticated,
  });
  const existingFavorite = favorites.find((favorite) =>
    hasFavoriteMatch(favorite, targetType, target.id),
  );

  const mutation = useMutation({
    mutationFn: async () => {
      if (existingFavorite) {
        await favoritesApi.removeFavorite(existingFavorite.id);
        return null;
      }

      return favoritesApi.addFavorite(
        targetType === "university"
          ? { university_id: target.id }
          : { college_id: target.id },
      );
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.favorites });
      const previousFavorites = queryClient.getQueryData(queryKeys.favorites) || [];

      if (existingFavorite) {
        queryClient.setQueryData(
          queryKeys.favorites,
          previousFavorites.filter((favorite) => favorite.id !== existingFavorite.id),
        );
      } else {
        queryClient.setQueryData(queryKeys.favorites, [
          buildOptimisticFavorite({ targetType, target }),
          ...previousFavorites,
        ]);
      }

      return { previousFavorites };
    },
    onError: (error, _variables, context) => {
      if (context?.previousFavorites) {
        queryClient.setQueryData(queryKeys.favorites, context.previousFavorites);
      }

      notifications.show({
        color: "red",
        title: "Favorite update failed",
        message: error.message,
      });
    },
    onSuccess: () => {
      notifications.show({
        color: "teal",
        title: existingFavorite ? "Removed from favorites" : "Saved to favorites",
        message: existingFavorite
          ? "The item was removed from your saved list."
          : "The item is now in your favorites.",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.favorites });
    },
  });

  const handleClick = () => {
    if (!isAuthenticated) {
      storePostAuthRedirect(`${location.pathname}${location.search}`);
      navigate("/auth/login");
      return;
    }

    mutation.mutate();
  };

  return (
    <ActionIcon
      size="lg"
      variant={variant}
      color={existingFavorite ? "red" : "gray"}
      aria-label={existingFavorite ? "Remove from favorites" : "Save to favorites"}
      onClick={handleClick}
      disabled={mutation.isPending}
    >
      {existingFavorite ? <IconHeartFilled size={18} /> : <IconHeart size={18} />}
    </ActionIcon>
  );
};

export const UniversityCard = ({ university }) => {
  return (
    <Card className="entity-card" padding="xl">
      <Stack gap="lg" h="100%">
        <Group justify="space-between" align="start">
          <Stack gap={2}>
            <Text size="xs" tt="uppercase" fw={800} c="gold.7" lts={1.5}>
              {formatUniversityType(university.type)}
            </Text>
            <Title order={3} fz={26}>
              {university.nameEn}
            </Title>
            {university.nameAr ? (
              <Text size="sm" c="dimmed">
                {university.nameAr}
              </Text>
            ) : null}
          </Stack>
          <FavoriteToggleButton targetType="university" target={university} />
        </Group>

        <Group gap="xs">
          <Badge variant="light" color="ink">
            <Group gap={6}>
              <IconMapPin size={14} />
              <span>{university.city}</span>
            </Group>
          </Badge>
          <Badge variant="light" color="gold">
            {university.collegeCount} colleges
          </Badge>
          <Badge variant="light" color="sage">
            {formatAffordability(university.affordabilityBand)}
          </Badge>
        </Group>

        <Text c="dimmed" lineClamp={3}>
          {university.description}
        </Text>

        <Group gap="xs">
          {university.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="dot" color="gold">
              {tag}
            </Badge>
          ))}
        </Group>

        <Group mt="auto" justify="space-between" align="center">
          <Stack gap={2}>
            <Text size="xs" tt="uppercase" fw={800} c="dimmed" lts={1}>
              From tuition
            </Text>
            <Text fw={800}>
              {formatCurrency(university.cheapestFee?.normalizedAmount, "EGP")}
            </Text>
          </Stack>

          <Button component={Link} to={`/universities/${university.id}`} rightSection={<IconArrowRight size={16} />}>
            View campus
          </Button>
        </Group>
      </Stack>
    </Card>
  );
};

export const CollegeCard = ({ college, universityName }) => {
  return (
    <Card className="entity-card" padding="xl">
      <Stack gap="lg" h="100%">
        <Group justify="space-between" align="start">
          <Stack gap={2}>
            <Text size="xs" tt="uppercase" fw={800} c="gold.7" lts={1.5}>
              {formatTag(college.category)}
            </Text>
            <Title order={3} fz={24}>
              {college.nameEn}
            </Title>
            {universityName ? (
              <Text size="sm" c="dimmed">
                {universityName}
              </Text>
            ) : null}
          </Stack>
          <FavoriteToggleButton targetType="college" target={college} />
        </Group>

        <Group gap="xs">
          <Badge variant="light" color="ink">
            {college.language}
          </Badge>
          <Badge variant="light" color="gold">
            {college.durationYears} years
          </Badge>
          <Badge variant="light" color="sage">
            {college.hasCreditHours ? "Credit hours" : "Standard track"}
          </Badge>
        </Group>

        <Text c="dimmed" lineClamp={3}>
          {college.description}
        </Text>

        <Group justify="space-between" align="end" mt="auto">
          <Stack gap={2}>
            <Text size="xs" tt="uppercase" fw={800} c="dimmed" lts={1}>
              Lowest tuition
            </Text>
            <Text fw={800}>{formatCurrency(college.cheapestFee?.normalizedAmount, "EGP")}</Text>
          </Stack>

          <Button component={Link} to={`/colleges/${college.id}`} rightSection={<IconArrowRight size={16} />}>
            Inspect college
          </Button>
        </Group>
      </Stack>
    </Card>
  );
};

export const RecommendationCard = ({ recommendation }) => {
  return (
    <Paper p="xl" className="entity-card">
      <Stack gap="lg">
        <Group justify="space-between" align="start">
          <Stack gap={2}>
            <Text size="xs" tt="uppercase" fw={800} c="gold.7" lts={1.5}>
              {recommendation.university.nameEn}
            </Text>
            <Title order={3}>{recommendation.college.nameEn}</Title>
            <Text c="dimmed">{recommendation.college.description}</Text>
          </Stack>

          <RingProgress
            size={96}
            roundCaps
            thickness={10}
            sections={[{ value: recommendation.score, color: "teal" }]}
            label={
              <Text ta="center" fw={800}>
                {Math.round(recommendation.score)}
              </Text>
            }
          />
        </Group>

        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
          <Paper p="md" bg="rgba(255,255,255,0.5)">
            <Group gap="xs">
              <ThemeIcon variant="light" color="gold" radius="xl">
                <IconWallet size={16} />
              </ThemeIcon>
              <Text fw={700}>{formatAffordability(recommendation.tuitionSummary.affordabilityStatus)}</Text>
            </Group>
            <Text size="sm" c="dimmed" mt={8}>
              {formatCurrency(
                recommendation.tuitionSummary.normalizedAmount,
                recommendation.tuitionSummary.targetCurrency,
              )}
            </Text>
          </Paper>
          <Paper p="md" bg="rgba(255,255,255,0.5)">
            <Group gap="xs">
              <ThemeIcon variant="light" color="teal" radius="xl">
                <IconSchool size={16} />
              </ThemeIcon>
              <Text fw={700}>{recommendation.matchedDepartments.length} matched departments</Text>
            </Group>
            <Text size="sm" c="dimmed" mt={8}>
              {recommendation.university.city}
            </Text>
          </Paper>
          <Paper p="md" bg="rgba(255,255,255,0.5)">
            <Group gap="xs">
              <ThemeIcon variant="light" color="grape" radius="xl">
                <IconStars size={16} />
              </ThemeIcon>
              <Text fw={700}>Strongest signals</Text>
            </Group>
            <Text size="sm" c="dimmed" mt={8}>
              Field {recommendation.scoreBreakdown.preferredFields} / Skills {recommendation.scoreBreakdown.skills}
            </Text>
          </Paper>
        </SimpleGrid>

        <List spacing="xs" size="sm">
          {recommendation.matchReasons.map((reason) => (
            <List.Item key={reason}>{reason}</List.Item>
          ))}
        </List>

        <Group gap="xs">
          {recommendation.matchedDepartments.slice(0, 3).map((department) => (
            <Badge key={department.nameEn} variant="light" color="sage">
              {department.nameEn} · {formatDemand(department.marketDemandScore)}
            </Badge>
          ))}
        </Group>

        <Group justify="space-between" mt="sm">
          <Group gap="sm">
            <FavoriteToggleButton targetType="college" target={recommendation.college} />
            <Text size="sm" c="dimmed">
              Save this college
            </Text>
          </Group>
          <Group>
            <Button variant="subtle" component={Link} to={`/universities/${recommendation.university.id}`}>
              University
            </Button>
            <Button component={Link} to={`/colleges/${recommendation.college.id}`}>
              College details
            </Button>
          </Group>
        </Group>
      </Stack>
    </Paper>
  );
};
