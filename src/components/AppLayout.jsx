import {
  Anchor,
  Box,
  Burger,
  Button,
  Container,
  Divider,
  Drawer,
  Group,
  Stack,
  Text,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconCompass, IconHeart, IconLogin2, IconSparkles, IconUserCircle } from "@tabler/icons-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider.jsx";

const publicLinks = [
  { to: "/universities", label: "Universities" },
  { to: "/recommendations", label: "Recommendations" },
];

const navClassName = ({ isActive }) =>
  `site-nav-link${isActive ? " site-nav-link--active" : ""}`;

export const AppLayout = ({ children }) => {
  const [opened, { open, close }] = useDisclosure(false);
  const { isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
    close();
  };

  const renderLinks = (isMobile = false) => (
    <Group gap={isMobile ? "sm" : "xl"} align="center" wrap="wrap">
      {publicLinks.map((item) => (
        <NavLink key={item.to} to={item.to} className={navClassName} onClick={close}>
          {item.label}
        </NavLink>
      ))}
      {isAuthenticated ? (
        <>
          <NavLink to="/favorites" className={navClassName} onClick={close}>
            Favorites
          </NavLink>
          <NavLink to="/account" className={navClassName} onClick={close}>
            Account
          </NavLink>
          <Button variant="light" color="gold" onClick={handleSignOut}>
            Sign out
          </Button>
        </>
      ) : (
        <>
          <Button
            variant="subtle"
            color="gray"
            leftSection={<IconLogin2 size={16} />}
            component={Link}
            to="/auth/login"
            onClick={close}
          >
            Log in
          </Button>
          <Button
            color="gold"
            leftSection={<IconSparkles size={16} />}
            component={Link}
            to="/auth/register"
            onClick={close}
          >
            Create account
          </Button>
        </>
      )}
    </Group>
  );

  return (
    <Box className="site-root">
      <Drawer
        opened={opened}
        onClose={close}
        position="right"
        title="UniScope"
        classNames={{ content: "site-drawer" }}
      >
        <Stack gap="md">{renderLinks(true)}</Stack>
      </Drawer>

      <header className="site-header">
        <Container size="xl">
          <Group justify="space-between" align="center" py="md">
            <Box component={Link} to="/" className="site-brand">
              <Box className="site-brand__mark">
                <IconCompass size={20} stroke={2.2} />
              </Box>
              <Box>
                <Text fw={800} className="site-brand__title">
                  UniScope
                </Text>
                <Text size="xs" c="dimmed">
                  Find the right campus path
                </Text>
              </Box>
            </Box>

            <Group visibleFrom="md">{renderLinks()}</Group>

            <Burger
              hiddenFrom="md"
              opened={opened}
              onClick={opened ? close : open}
              aria-label="Toggle navigation"
            />
          </Group>
        </Container>
      </header>

      <main key={location.pathname} className="page-transition">
        {children}
      </main>

      <footer className="site-footer">
        <Container size="xl">
          <Box className="footer-panel">
            <Group justify="space-between" align="flex-start" gap="xl">
              <Stack gap={4}>
                <Text fw={700} c="white">
                  UniScope
                </Text>
                <Text maw={420} c="rgba(255,255,255,0.72)">
                  Browse universities, understand tuition, and turn scattered academic data into a clear next step.
                </Text>
              </Stack>

              <Group gap="xl" align="flex-start">
                <Stack gap={6}>
                  <Text fw={600} c="white">
                    Explore
                  </Text>
                  <Anchor component={Link} to="/universities" c="rgba(255,255,255,0.72)">
                    Directory
                  </Anchor>
                  <Anchor component={Link} to="/recommendations" c="rgba(255,255,255,0.72)">
                    Recommendations
                  </Anchor>
                </Stack>
                <Stack gap={6}>
                  <Text fw={600} c="white">
                    Account
                  </Text>
                  <Anchor component={Link} to={isAuthenticated ? "/favorites" : "/auth/login"} c="rgba(255,255,255,0.72)">
                    <Group gap={6}>
                      <IconHeart size={14} />
                      <span>Favorites</span>
                    </Group>
                  </Anchor>
                  <Anchor component={Link} to={isAuthenticated ? "/account" : "/auth/register"} c="rgba(255,255,255,0.72)">
                    <Group gap={6}>
                      <IconUserCircle size={14} />
                      <span>Profile</span>
                    </Group>
                  </Anchor>
                </Stack>
              </Group>
            </Group>

            <Divider my="lg" color="rgba(255,255,255,0.12)" />
            <Text size="sm" c="rgba(255,255,255,0.56)">
              Built for students comparing universities, colleges, and future-fit study paths.
            </Text>
          </Box>
        </Container>
      </footer>
    </Box>
  );
};
