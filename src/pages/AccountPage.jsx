import { Button, Container, Paper, PasswordInput, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useForm } from "@mantine/form";
import { useMutation } from "@tanstack/react-query";
import { PageHero } from "../components/SharedUI.jsx";
import { authApi } from "../lib/api.js";
import { useAuth } from "../providers/AuthProvider.jsx";

export const AccountPage = () => {
  const { user } = useAuth();
  const form = useForm({
    initialValues: {
      currentPassword: "",
      password: "",
      confirmPassword: "",
    },
    validate: {
      confirmPassword: (value, values) =>
        value !== values.password ? "Passwords must match" : null,
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      notifications.show({
        color: "teal",
        title: "Password updated",
        message: "Your password has been changed successfully.",
      });
      form.reset();
    },
    onError: (error) => {
      notifications.show({
        color: "red",
        title: "Password update failed",
        message: error.message,
      });
    },
  });

  return (
    <Container size="lg" py="xl">
      <Stack gap="2rem">
        <PageHero
          eyebrow="Account"
          title={`Welcome, ${user?.username}`}
          description="This area keeps the account surface intentionally small: session details and password management."
          stats={[
            { label: "Username", value: user?.username || "Unknown", caption: "Current account handle" },
            { label: "Phone", value: user?.phoneNumber || "Unknown", caption: "Used for login" },
            { label: "Role", value: user?.role || "user", caption: "Expected student-facing role" },
          ]}
        />

        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          <Paper p="xl" className="pattern-panel">
            <Stack gap="sm">
              <Title order={3}>Session details</Title>
              <Text c="dimmed">Email: {user?.email || "No email provided"}</Text>
              <Text c="dimmed">Phone: {user?.phoneNumber || "No phone provided"}</Text>
              <Text c="dimmed">Role: {user?.role || "user"}</Text>
            </Stack>
          </Paper>

          <Paper p="xl" className="auth-surface">
            <form
              onSubmit={form.onSubmit(({ confirmPassword, ...values }) =>
                changePasswordMutation.mutate(values),
              )}
            >
              <Stack>
                <Title order={3}>Change password</Title>
                <PasswordInput label="Current password" {...form.getInputProps("currentPassword")} />
                <PasswordInput label="New password" {...form.getInputProps("password")} />
                <PasswordInput label="Confirm new password" {...form.getInputProps("confirmPassword")} />
                <Button type="submit" color="gold" loading={changePasswordMutation.isPending}>
                  Update password
                </Button>
              </Stack>
            </form>
          </Paper>
        </SimpleGrid>
      </Stack>
    </Container>
  );
};
