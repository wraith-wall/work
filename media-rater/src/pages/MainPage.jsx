import Header from "../layouts/Header";
import Aside from "../layouts/Aside";
import Footer from "../layouts/Footer";
function MainPage() {
  const categories = [
    { name: "Films", count: 0 },
    { name: "TV Shows", count: 0 },
    { name: "Videogames", count: 0 },
    { name: "Books", count: 0 },
    { name: "Sports Broadcasts", count: 0 },
    { name: "Musical Albums", count: 0 },
    { name: "Podcasts", count: 0 },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-row flex-1">
        <Aside
          position="order-first"
          username="JohnDoe"
          count={5}
          type="rated"
          categories={categories}
        />
        <main className="flex-1 bg-[#F5F5F5]">
          <p>Welcome to Media Rater</p>
        </main>
        <Aside position="order-last">Right Sidebar Content</Aside>
      </div>
      <Footer />
    </div>
  );
}
export default MainPage;
