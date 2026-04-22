import {
  Alert,
  Badge,
  Box,
  Center,
  Group,
  Loader,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { IconAlertCircle, IconArrowRight, IconSparkles } from "@tabler/icons-react";

export const PageHero = ({ eyebrow, title, description, actions, stats, children }) => {
  return (
    <Paper className="hero-panel" p={{ base: "xl", md: "3rem" }}>
      <Stack gap="lg">
        {eyebrow ? (
          <Group gap="xs">
            <ThemeIcon variant="light" color="gold" radius="xl">
              <IconSparkles size={16} />
            </ThemeIcon>
            <Text size="sm" tt="uppercase" fw={800} c="gold.6" lts={2}>
              {eyebrow}
            </Text>
          </Group>
        ) : null}

        <Stack gap="sm" maw={760}>
          <Title order={1} fz={{ base: 34, md: 56 }} lh={1}>
            {title}
          </Title>
          <Text size="lg" c="dimmed">
            {description}
          </Text>
        </Stack>

        {actions}

        {stats?.length ? (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: stats.length }} spacing="md">
            {stats.map((stat) => (
              <Paper key={stat.label} className="stat-card" p="lg">
                <Text size="xs" tt="uppercase" fw={800} c="dimmed" lts={1}>
                  {stat.label}
                </Text>
                <Text fz={28} fw={800} mt={8}>
                  {stat.value}
                </Text>
                {stat.caption ? (
                  <Text size="sm" c="dimmed" mt={4}>
                    {stat.caption}
                  </Text>
                ) : null}
              </Paper>
            ))}
          </SimpleGrid>
        ) : null}

        {children}
      </Stack>
    </Paper>
  );
};

export const SectionHeading = ({ eyebrow, title, description, action }) => {
  return (
    <Group justify="space-between" align="end" mb="lg" gap="xl">
      <Stack gap={6}>
        {eyebrow ? (
          <Badge variant="light" color="gold" size="lg">
            {eyebrow}
          </Badge>
        ) : null}
        <Title order={2}>{title}</Title>
        {description ? (
          <Text c="dimmed" maw={640}>
            {description}
          </Text>
        ) : null}
      </Stack>
      {action ? (
        <Group gap={6} className="inline-action">
          {action}
          <IconArrowRight size={16} />
        </Group>
      ) : null}
    </Group>
  );
};

export const EmptyState = ({ title, description, action }) => {
  return (
    <Paper p="xl" className="pattern-panel">
      <Stack align="center" ta="center" gap="sm">
        <Title order={3}>{title}</Title>
        <Text c="dimmed" maw={540}>
          {description}
        </Text>
        {action}
      </Stack>
    </Paper>
  );
};

export const LoadingState = ({ label = "Loading..." }) => {
  return (
    <Center py="4rem">
      <Stack align="center" gap="sm">
        <Loader color="gold" />
        <Text c="dimmed">{label}</Text>
      </Stack>
    </Center>
  );
};

export const ErrorState = ({ error, retry }) => {
  return (
    <Alert
      variant="light"
      color="red"
      radius="xl"
      title="We could not load this section"
      icon={<IconAlertCircle size={18} />}
    >
      <Stack gap="sm">
        <Text size="sm">{error?.message || "Something went wrong."}</Text>
        {retry ? <Box>{retry}</Box> : null}
      </Stack>
    </Alert>
  );
};
