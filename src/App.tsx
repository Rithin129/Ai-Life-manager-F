import { useStore } from './store';
import { Layout } from './components';
import {
  Dashboard,
  Reminders,
  Routines,
  Professional,
  Health,
  Bills,
  Cars,
  Subscriptions,
  Travel,
  Notes,
  Vault,
  Games,
  AI,
} from './pages';

function App() {
  const { activeSection } = useStore();

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard />;
      case 'reminders':
        return <Reminders />;
      case 'routines':
        return <Routines />;
      case 'professional':
        return <Professional />;
      case 'health':
        return <Health />;
      case 'bills':
        return <Bills />;
      case 'cars':
        return <Cars />;
      case 'subscriptions':
        return <Subscriptions />;
      case 'travel':
        return <Travel />;
      case 'notes':
        return <Notes />;
      case 'vault':
        return <Vault />;
      case 'games':
        return <Games />;
      case 'ai':
        return <AI />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout>
      {renderSection()}
    </Layout>
  );
}

export default App;
