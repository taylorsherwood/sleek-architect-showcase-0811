import { Link } from "react-router-dom";
import OptimizedImage from "@/components/OptimizedImage";
import taylorHeadshot from "@/assets/taylor-headshot.webp";

interface AuthorBioProps {
  compact?: boolean;
  detailed?: boolean;
}

const AuthorBio = ({ compact = false, detailed = false }: AuthorBioProps) => {
  if (detailed) {
    return (
      <section className="mt-16 pt-10 border-t border-border" aria-labelledby="article-author-heading">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="w-24 h-24 rounded-full overflow-hidden flex-shrink-0">
            <OptimizedImage src={taylorHeadshot} alt="Taylor Sherwood, founder of Echelon Property Group" title="Taylor Sherwood, Echelon Property Group" width={200} height={200} className="w-full h-full object-cover object-[50%_30%]" />
          </div>
          <div>
            <h2 id="article-author-heading" className="text-2xl font-light text-architectural mb-3">About the Author</h2>
            <p className="text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Taylor Sherwood</strong> is the founder of Echelon Property Group and a Global Advisor with Engel & Völkers Austin. He has advised Austin buyers, sellers and investors for more than 11 years across Travis, Williamson and Hays counties, with a focus on luxury homes, investment property and private, off-market sales.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              <a href="tel:+15126613843" className="underline underline-offset-4">512.661.3843</a>
              <span aria-hidden="true"> · </span>
              <a href="mailto:taylor@echelonpropertygroup.com" className="underline underline-offset-4">taylor@echelonpropertygroup.com</a>
              <span aria-hidden="true"> · </span>TREC #734520
            </p>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              Engel & Völkers Austin, 3700 Bee Caves Rd, Suite 102, Austin, TX 78746. Each Engel & Völkers brokerage is independently owned and operated. This article is for general information and is not financial, tax or legal advice.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (compact) {
    return (
      <div className="mt-16 pt-8 border-t border-border">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
            <OptimizedImage src={taylorHeadshot} alt="Taylor Sherwood - Austin Real Estate Advisor" title="Taylor Sherwood, Austin luxury real estate advisor" width={160} height={160} className="w-full h-full object-cover object-[50%_30%]" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-foreground">Taylor Sherwood</h3>
            <p className="text-sm text-muted-foreground">Austin Real Estate Advisor · Echelon Property Group</p>
            <p className="text-sm text-muted-foreground mt-1">CLHMS · Luxury Homes · Land Development · Commercial Real Estate · Investment Property</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="mt-16 pt-8 border-t border-border">
      <div className="flex flex-col sm:flex-row items-start gap-6">
        <div className="w-20 h-20 rounded-full overflow-hidden flex-shrink-0">
          <OptimizedImage src={taylorHeadshot} alt="Taylor Sherwood - Austin Real Estate Advisor" title="Taylor Sherwood, Austin luxury real estate advisor" width={200} height={200} className="w-full h-full object-cover object-[50%_30%]" />
        </div>
        <div>
          <p className="text-minimal text-gold mb-2 font-extrabold">ABOUT THE AUTHOR</p>
          <h3 className="text-xl font-display font-medium text-foreground mb-2">Taylor Sherwood</h3>
          <p className="text-sm text-muted-foreground mb-1">Austin Real Estate Advisor · Echelon Property Group</p>
          <p className="text-muted-foreground leading-relaxed mt-3">
            Taylor Sherwood is a Certified Luxury Home Marketing Specialist (CLHMS) and top-performing Austin real estate advisor. 

            He specializes in luxury residential properties, land development, commercial real estate, and investment property 
            across Austin and the Texas Hill Country. With deep market expertise and a results-driven approach, Taylor helps 
            buyers, sellers, and investors navigate Austin's most competitive real estate segments.
          </p>
          <div className="mt-4">
            <Link to="/contact" className="text-minimal text-foreground hover:text-muted-foreground transition-colors duration-300">
              CONTACT TAYLOR SHERWOOD →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AuthorBio;
