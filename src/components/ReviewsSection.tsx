/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, ThumbsUp, CheckCircle, ShieldAlert, Sparkles } from 'lucide-react';
import { Review, MenuItem } from '../types';
import { INITIAL_REVIEWS } from '../data';
import { useNotifications } from './NotificationManager';

interface ReviewsSectionProps {
  items: MenuItem[];
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ items }) => {
  const { addNotification } = useNotifications();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filterRating, setFilterRating] = useState<number | 'all'>('all');

  // New review form fields
  const [newAuthor, setNewAuthor] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [formError, setFormError] = useState('');

  // Load reviews from localStorage or set defaults
  useEffect(() => {
    const saved = localStorage.getItem('root_care_reviews');
    if (saved) {
      try {
        setReviews(JSON.parse(saved));
      } catch (e) {
        setReviews(INITIAL_REVIEWS);
      }
    } else {
      setReviews(INITIAL_REVIEWS);
      localStorage.setItem('root_care_reviews', JSON.stringify(INITIAL_REVIEWS));
    }
  }, []);

  // Set default category to first item
  useEffect(() => {
    if (items.length > 0 && !newCategory) {
      setNewCategory(items[0].name);
    }
  }, [items, newCategory]);

  // Save reviews whenever state updates
  const saveReviews = (updatedReviews: Review[]) => {
    setReviews(updatedReviews);
    localStorage.setItem('root_care_reviews', JSON.stringify(updatedReviews));
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newAuthor.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!newComment.trim()) {
      setFormError('Please write your valuable feedback comment.');
      return;
    }
    if (newComment.length < 10) {
      setFormError('Feedback comment must be at least 10 characters.');
      return;
    }

    const newReviewObj: Review = {
      id: Math.random().toString(36).substring(7),
      author: newAuthor,
      rating: newRating,
      comment: newComment,
      date: new Date().toISOString().split('T')[0],
      category: newCategory,
      verifiedPurchase: true, // Mock verified purchase
    };

    const updated = [newReviewObj, ...reviews];
    saveReviews(updated);

    // Reset Form
    setNewAuthor('');
    setNewComment('');
    setNewRating(5);
    setFormError('');

    // Trigger Notification Toast
    addNotification(
      'Feedback Published!',
      `Thank you ${newAuthor}! Your review has been added to our live board.`,
      'success'
    );
  };

  // Calculations
  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  const totalReviewsCount = reviews.length;

  const countByRating = (stars: number) => {
    return reviews.filter((r) => r.rating === stars).length;
  };

  const filteredReviews = filterRating === 'all'
    ? reviews
    : reviews.filter((r) => r.rating === filterRating);

  return (
    <div className="space-y-8" id="reviews-section">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h3 className="font-serif font-bold text-2xl text-amber-200 sm:text-3xl">
          Customer Reviews & Feedback
        </h3>
        <p className="text-sm text-neutral-400">
          Confidence begins with authentic feedback. Read real-life reviews from our Unisex clinic clients in Anakapalle or leave your own rating.
        </p>
      </div>

      {/* Aggregate Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-neutral-900 border border-neutral-850 rounded-2xl p-6 shadow-xl">
        {/* Left column: Big average */}
        <div className="md:col-span-4 flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-neutral-800 pb-6 md:pb-0">
          <span className="text-6xl font-bold text-amber-200 font-sans">{averageRating}</span>
          <div className="flex items-center gap-0.5 mt-2 mb-1 text-amber-400">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 fill-current ${
                  i < Math.round(parseFloat(averageRating)) ? 'text-amber-400' : 'text-neutral-800'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-neutral-400 font-mono">Based on {totalReviewsCount} verified reviews</span>
        </div>

        {/* Middle column: Rating bars */}
        <div className="md:col-span-5 flex flex-col justify-center space-y-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = countByRating(stars);
            const percent = totalReviewsCount > 0 ? (count / totalReviewsCount) * 100 : 0;
            return (
              <div key={stars} className="flex items-center gap-3 text-xs text-neutral-400">
                <span className="w-12 font-medium flex items-center gap-1 justify-end">
                  {stars} <Star className="w-3.5 h-3.5 fill-current text-amber-400" />
                </span>
                <div className="flex-1 h-2 bg-neutral-950 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="w-8 text-right font-mono text-neutral-500">{count}</span>
              </div>
            );
          })}
        </div>

        {/* Right column: Highlights */}
        <div className="md:col-span-3 flex flex-col justify-center items-center md:items-start p-2 text-center md:text-left space-y-2">
          <div className="flex items-center gap-1 text-amber-200 font-semibold text-sm">
            <Sparkles className="w-4 h-4" />
            <span>100% Botanical</span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            All services and formulations are organic and zero-chemical, suitable for sensitive scalps.
          </p>
        </div>
      </div>

      {/* Review Submission & Review Feed Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Submit New Feedback Form */}
        <div className="lg:col-span-5 bg-neutral-900 border border-neutral-850 rounded-2xl p-6 shadow-xl lg:sticky lg:top-24">
          <h4 className="font-serif font-bold text-lg text-amber-200 mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Share Your Experience
          </h4>

          <form onSubmit={handleReviewSubmit} className="space-y-4">
            {formError && (
              <div className="p-3 bg-red-950/40 border border-red-900 text-red-400 rounded-xl text-xs flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Your Full Name</label>
              <input
                type="text"
                placeholder="Ramesh Naidu"
                className="w-full px-3 py-2 rounded-lg border border-neutral-850 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm bg-neutral-950 text-neutral-200"
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1">Product or Service</label>
                <select
                  className="w-full px-3 py-2 rounded-lg border border-neutral-850 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs bg-neutral-950 text-neutral-200"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                >
                  {items.map((item) => (
                    <option key={item.id} value={item.name} className="bg-neutral-900 text-neutral-200">
                      {item.name} ({item.gender === 'gents' ? 'Gents' : 'Ladies'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1">Overall Rating</label>
                <div className="flex items-center gap-1.5 h-[38px]">
                  {[1, 2, 3, 4, 5].map((stars) => (
                    <button
                      key={stars}
                      type="button"
                      className="transition-transform duration-100 hover:scale-110 focus:outline-none cursor-pointer"
                      onClick={() => setNewRating(stars)}
                      onMouseEnter={() => setHoveredRating(stars)}
                      onMouseLeave={() => setHoveredRating(null)}
                    >
                      <Star
                        className={`w-6 h-6 fill-current ${
                          stars <= (hoveredRating ?? newRating) ? 'text-amber-400' : 'text-neutral-800'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Detailed Review</label>
              <textarea
                rows={4}
                placeholder="How was your hair treatment? Share details about the herbal fragrance, cooling effect, and results."
                className="w-full px-3 py-2 rounded-lg border border-neutral-850 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm bg-neutral-950 text-neutral-200 resize-none"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-amber-200 hover:bg-white text-neutral-950 rounded-xl text-sm font-bold transition-all shadow-md cursor-pointer"
            >
              Submit Feedback
            </button>
          </form>
        </div>

        {/* Right Side: Reviews Feed */}
        <div className="lg:col-span-7 space-y-4">
          {/* Rating filter bar */}
          <div className="flex flex-wrap gap-2 items-center text-xs pb-2 border-b border-neutral-800">
            <span className="text-neutral-400 font-medium">Filter by Rating:</span>
            <button
              onClick={() => setFilterRating('all')}
              className={`px-3 py-1 rounded-full border transition-all cursor-pointer ${
                filterRating === 'all'
                  ? 'bg-amber-200 text-neutral-950 border-amber-200 font-bold'
                  : 'bg-neutral-950 text-neutral-400 hover:text-amber-200 border-neutral-850'
              }`}
            >
              All reviews
            </button>
            {[5, 4, 3, 2, 1].map((rating) => (
              <button
                key={rating}
                onClick={() => setFilterRating(rating)}
                className={`px-3 py-1 rounded-full border flex items-center gap-1 transition-all cursor-pointer ${
                  filterRating === rating
                    ? 'bg-amber-200 text-neutral-950 border-amber-200 font-bold'
                    : 'bg-neutral-950 text-neutral-400 hover:text-amber-200 border-neutral-850'
                }`}
              >
                {rating} <Star className="w-3 h-3 fill-current" />
              </button>
            ))}
          </div>

          {/* Feed List */}
          <div className="space-y-4 max-h-[580px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredReviews.length === 0 ? (
              <div className="text-center py-10 bg-neutral-900 border border-neutral-850 rounded-xl">
                <p className="text-sm text-neutral-500 italic">No reviews found for this rating.</p>
              </div>
            ) : (
              filteredReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-neutral-950 border border-neutral-850 hover:border-neutral-800 transition-all p-5 rounded-xl shadow-xs space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-semibold text-sm text-neutral-100 flex items-center gap-1.5">
                        {review.author}
                        {review.verifiedPurchase && (
                          <span className="text-[10px] font-sans font-medium text-amber-200 bg-neutral-900 border border-neutral-800 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                            <CheckCircle className="w-2.5 h-2.5 fill-current" /> Verified Client
                          </span>
                        )}
                      </h5>
                      <span className="text-[10px] font-mono text-neutral-400">Reviewed item: {review.category}</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">{review.date}</span>
                  </div>

                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 fill-current ${
                          i < review.rating ? 'text-amber-400' : 'text-neutral-800'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {review.comment}
                  </p>

                  <div className="flex items-center gap-4 text-[11px] text-neutral-500 pt-1">
                    <button className="flex items-center gap-1 hover:text-amber-200 transition-colors cursor-pointer">
                      <ThumbsUp className="w-3.5 h-3.5" /> Helpful (0)
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
