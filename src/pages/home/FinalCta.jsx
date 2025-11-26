import { Button } from "../../components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

function FinalCta() {
  return (
    <div className="bg-primary/5 py-24">
      <div className="container mx-auto px-4 text-center">
        <h2 className="mb-8 text-3xl font-bold">
          Ready to Take Control of Your Liver Health?
        </h2>
        <Link to="/sign-up">
          <Button size="lg" className="bg-primary hover:bg-primary/90">
            Get Started Now
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default FinalCta;
