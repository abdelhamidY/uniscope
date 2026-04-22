import { Button, Container, Stack } from "@mantine/core";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/SharedUI.jsx";

export const NotFoundPage = () => {
  return (
    <Container size="md" py="6rem">
      <Stack>
        <EmptyState
          title="This page does not exist"
          description="The route may be outdated, or the page has not been added to the public UniScope app."
          action={
            <Button component={Link} to="/">
              Return home
            </Button>
          }
        />
      </Stack>
    </Container>
  );
};
