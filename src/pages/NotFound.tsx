import { Card, CardContent } from "@/components/ui/card";

function NotFound() {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Card className="w-[400px]">
          <CardContent>
            <p className="text-center">Uai, encontramo esse trem não, sô!</p>
          </CardContent>
          <img src="/assets/404.svg" alt="Not Found" className="w-72 h-72 mb-4 self-center" />
        </Card>
      </div>
      
    );
}

export default NotFound;