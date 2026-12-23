import About from "./components/About";
import Familles from "./components/Familles";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import Recherche from "./components/Recherche";
import Services from "./components/Services";
import Tours from "./components/Tours";

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Recherche />
        <Familles />
        <Services />
        <Tours />
      </main>
      <Footer />
    </>
  );
}

export default App;
