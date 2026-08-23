import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Tutorials() {
  return (
    <>
      <Navbar />

    <section id="tutorials" className="py-5">

<div className="container">

<h2 className="section-title text-center">
Popular Tutorials
</h2>

<div className="row mt-5">

<div className="col-md-4">

<div className="card bg-dark text-white">

<iframe
height="250"
src="https://www.youtube.com/embed/bMknfKXIFA8"
title="React"
allowFullScreen
></iframe>

<div className="card-body">
<h5>React Crash Course</h5>
</div>

</div>

</div>

<div className="col-md-4">

<div className="card bg-dark text-white">

<iframe
height="250"
src="https://www.youtube.com/embed/Oe421EPjeBE"
title="Node"
allowFullScreen
></iframe>

<div className="card-body">
<h5>Node.js Beginner Course</h5>
</div>

</div>

</div>

<div className="col-md-4">

<div className="card bg-dark text-white">

<iframe
height="250"
src="https://www.youtube.com/embed/aGu0fbkHhek?si=Pkz7F15U4FVJp_Ww"
title="MongoDB"
allowFullScreen
></iframe>

<div className="card-body">
<h5>Data Science</h5>
</div>

</div>

</div>

</div>

<div className="row mt-5">

<div className="col-md-4">

<div className="card bg-dark text-white">

<iframe
height="250"
src="https://www.youtube.com/embed/bMknfKXIFA8"
title="React"
allowFullScreen
></iframe>

<div className="card-body">
<h5>React Crash Course</h5>
</div>

</div>

</div>

<div className="col-md-4">

<div className="card bg-dark text-white">

<iframe
height="250"
src="https://www.youtube.com/embed/BMAAPAkF8SM?si=9mCRUMKWeXNRdG1J"
title="Node"
allowFullScreen
></iframe>

<div className="card-body">
<h5>AI & No Code</h5>
</div>

</div>

</div>

<div className="col-md-4">

<div className="card bg-dark text-white">

<iframe
height="250"
src="https://www.youtube.com/embed/VGFpV3Qj4as?si=yBlUT5LTnAzeSn4p"
title="MongoDB"
allowFullScreen
></iframe>

<div className="card-body">
<h5>Artificial Intelligence Basics</h5>
</div>

</div>

</div>

</div>

</div>

</section>
      <Footer />
    </>
  );
}

export default Tutorials;