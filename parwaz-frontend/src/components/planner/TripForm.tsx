import { useState, type FormEvent } from "react";
import { interestOptions } from "@/data/destinations";
import type { ActivityLevel, GroupType, PlannerGeneratePayload, TravelStyle } from "@/types/trip";
import Button from "@/components/common/Button";

interface TripFormProps {
  onSubmit: (payload: PlannerGeneratePayload) => void;
  submitting: boolean;
  initialCity?: string;
  initialCountry?: string;
}

const groupTypes: GroupType[] = ["Solo", "Couple", "Family", "Friends", "Business"];
const activityLevels: ActivityLevel[] = ["Relaxed", "Moderate", "Active"];
const travelStyles: TravelStyle[] = ["Budget", "Mid-range", "Luxury", "Backpacker"];

const fieldClass =
  "w-full rounded-xl border border-parwaz-text/15 bg-white px-4 py-3 text-sm text-parwaz-text focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40";
const labelClass = "block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5";

export default function TripForm({ onSubmit, submitting, initialCity, initialCountry }: TripFormProps) {
  const [country, setCountry] = useState(initialCountry ?? "");
  const [city, setCity] = useState(initialCity ?? "");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState(2000);
  const [currency, setCurrency] = useState("USD");
  const [groupType, setGroupType] = useState<GroupType>("Couple");
  const [interests, setInterests] = useState<string[]>([]);
  const [hotelPreference, setHotelPreference] = useState("Mid-range");
  const [foodPreference, setFoodPreference] = useState("No preference");
  const [transportPreference, setTransportPreference] = useState("Public transport");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>("Moderate");
  const [travelStyle, setTravelStyle] = useState<TravelStyle>("Mid-range");
  const [error, setError] = useState<string | null>(null);

  const toggleInterest = (interest: string) => {
    setInterests((prev) => (prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!country || !city || !startDate || !endDate) {
      setError("Please fill in destination and travel dates.");
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setError("End date must be on or after the start date.");
      return;
    }
    onSubmit({
      destination_country: country,
      city,
      start_date: startDate,
      end_date: endDate,
      travelers,
      budget,
      currency,
      group_type: groupType,
      interests,
      hotel_preference: hotelPreference,
      food_preference: foodPreference,
      transportation_preference: transportPreference,
      activity_level: activityLevel,
      travel_style: travelStyle,
      preferred_language: "English",
      save_trip: true,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto bg-white rounded-3xl border border-parwaz-text/10 shadow-sm p-6 md:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Country</label>
          <input className={fieldClass} value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Japan" required />
        </div>
        <div>
          <label className={labelClass}>City</label>
          <input className={fieldClass} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Tokyo" required />
        </div>
        <div>
          <label className={labelClass}>Start date</label>
          <input type="date" className={fieldClass} value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
        </div>
        <div>
          <label className={labelClass}>End date</label>
          <input type="date" className={fieldClass} value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
        </div>
        <div>
          <label className={labelClass}>Travelers</label>
          <input type="number" min={1} max={50} className={fieldClass} value={travelers} onChange={(e) => setTravelers(Number(e.target.value))} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Budget</label>
            <input type="number" min={1} className={fieldClass} value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
          </div>
          <div>
            <label className={labelClass}>Currency</label>
            <select className={fieldClass} value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {["USD", "EUR", "GBP", "PKR", "AED", "SGD", "JPY"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className={labelClass}>Travel style</label>
        <div className="flex flex-wrap gap-2">
          {travelStyles.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => setTravelStyle(s)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                travelStyle === s ? "bg-parwaz-dark text-white" : "bg-parwaz-cream text-parwaz-muted hover:text-parwaz-text"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>Who's traveling</label>
        <div className="flex flex-wrap gap-2">
          {groupTypes.map((g) => (
            <button
              type="button"
              key={g}
              onClick={() => setGroupType(g)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                groupType === g ? "bg-parwaz-dark text-white" : "bg-parwaz-cream text-parwaz-muted hover:text-parwaz-text"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>Interests</label>
        <div className="flex flex-wrap gap-2">
          {interestOptions.map((interest) => (
            <button
              type="button"
              key={interest}
              onClick={() => toggleInterest(interest)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                interests.includes(interest) ? "bg-parwaz-terracotta text-white" : "bg-parwaz-cream text-parwaz-muted hover:text-parwaz-text"
              }`}
            >
              {interest}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <label className={labelClass}>Hotel preference</label>
          <select className={fieldClass} value={hotelPreference} onChange={(e) => setHotelPreference(e.target.value)}>
            {["Budget", "Mid-range", "Luxury", "Boutique"].map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Food preference</label>
          <select className={fieldClass} value={foodPreference} onChange={(e) => setFoodPreference(e.target.value)}>
            {["No preference", "Vegetarian", "Vegan", "Halal", "Gluten-free"].map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Transportation</label>
          <select className={fieldClass} value={transportPreference} onChange={(e) => setTransportPreference(e.target.value)}>
            {["Public transport", "Rental car", "Private driver", "Walking + transit"].map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Activity level</label>
        <div className="flex gap-2">
          {activityLevels.map((level) => (
            <button
              type="button"
              key={level}
              onClick={() => setActivityLevel(level)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                activityLevel === level ? "bg-parwaz-dark text-white" : "bg-parwaz-cream text-parwaz-muted hover:text-parwaz-text"
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" size="lg" fullWidth loading={submitting}>
        Create My Journey
      </Button>
    </form>
  );
}
