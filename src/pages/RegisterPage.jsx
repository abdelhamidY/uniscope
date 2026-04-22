import { Anchor, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useForm } from "@mantine/form";
import { Link, useNavigate } from "react-router-dom";
import { consumePostAuthRedirect } from "../lib/auth.js";
import { PageHero } from "../components/SharedUI.jsx";
import { useAuth } from "../providers/AuthProvider.jsx";

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const form = useForm({
    initialValues: {
      username: "",
      email: "",
      phone_number: "",
      password: "",
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    try {
      await signUp(values);
      navigate(consumePostAuthRedirect() || "/recommendations", { replace: true });
    } catch (error) {
      notifications.show({
        color: "red",
        title: "Registration failed",
        message: error.message,
      });
    }
  });

  return (
    <Container size="md" py="xl">
      <Stack gap="2rem">
        <PageHero
          eyebrow="Create account"
          title="Save campuses, store preferences, and get ranked suggestions."
          description="Registration creates a student-facing account and keeps your recommendations attached to one session."
        />

        <Paper p="xl" className="auth-surface">
          <form onSubmit={handleSubmit}>
            <Stack>
              <Title order={3}>Create your UniScope account</Title>
              <TextInput label="Name" placeholder="Your name" {...form.getInputProps("username")} />
              <TextInput label="Email" placeholder="you@example.com" {...form.getInputProps("email")} />
              <TextInput label="Phone number" placeholder="01000000000" {...form.getInputProps("phone_number")} />
              <PasswordInput label="Password" {...form.getInputProps("password")} />
              <Button type="submit" color="gold">
                Create account
              </Button>
              <Text size="sm" c="dimmed">
                Already registered?{" "}
                <Anchor component={Link} to="/auth/login">
                  Log in
                </Anchor>
                .
              </Text>
            </Stack>
          </form>
        </Paper>
      </Stack>
    </Container>
  );
};
