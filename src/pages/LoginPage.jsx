import { Anchor, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useForm } from "@mantine/form";
import { useNavigate, Link } from "react-router-dom";
import { consumePostAuthRedirect } from "../lib/auth.js";
import { PageHero } from "../components/SharedUI.jsx";
import { useAuth } from "../providers/AuthProvider.jsx";

export const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const form = useForm({
    initialValues: {
      phone_number: "",
      password: "",
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    try {
      await signIn(values);
      navigate(consumePostAuthRedirect() || "/recommendations", { replace: true });
    } catch (error) {
      notifications.show({
        color: "red",
        title: "Login failed",
        message: error.message,
      });
    }
  });

  return (
    <Container size="md" py="xl">
      <Stack gap="2rem">
        <PageHero
          eyebrow="Log in"
          title="Return to your shortlist and recommendation profile."
          description="Sign in with the same phone number and password used for your UniScope account."
        />

        <Paper p="xl" className="auth-surface">
          <form onSubmit={handleSubmit}>
            <Stack>
              <Title order={3}>Welcome back</Title>
              <Text c="dimmed">Your session unlocks favorites, saved preferences, and personalized recommendations.</Text>
              <TextInput
                label="Phone number"
                placeholder="01000000000"
                {...form.getInputProps("phone_number")}
              />
              <PasswordInput label="Password" {...form.getInputProps("password")} />
              <Button type="submit" color="gold">
                Log in
              </Button>
              <Text size="sm" c="dimmed">
                Need an account?{" "}
                <Anchor component={Link} to="/auth/register">
                  Create one here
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
