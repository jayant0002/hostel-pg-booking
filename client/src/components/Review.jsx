import React, { useState } from 'react';
import StarRating from './StarRating';
import API from '../services/api';

const Review = ({ review, isOwner, onReplyAdded }) => {
  const [isReplying, setIsReplying] = useState(false);
  const [reply, setReply] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;

    setSubmittingReply(true);
    try {
      const response = await API.post(`/review/reply/${review.id}`, {
        ownerReply: reply
      });

      onReplyAdded && onReplyAdded(response.data.review);
      setReply('');
      setIsReplying(false);
    } catch (error) {
      console.error('Error adding reply:', error);
    } finally {
      setSubmittingReply(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
      {/* Review Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold">
              {review.user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{review.user?.name || 'Anonymous'}</h4>
            <p className="text-sm text-gray-500">{formatDate(review.createdAt)}</p>
          </div>
        </div>
        <StarRating rating={review.rating} size="sm" />
      </div>

      {/* Review Comment */}
      {review.comment && (
        <p className="text-gray-700 leading-relaxed">{review.comment}</p>
      )}

      {/* Owner Reply */}
      {review.ownerReply && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm font-semibold text-blue-900">Owner Reply</span>
            <span className="text-xs text-blue-600">
              {formatDate(review.updatedAt)}
            </span>
          </div>
          <p className="text-blue-800">{review.ownerReply}</p>
        </div>
      )}

      {/* Reply Section for Owners */}
      {isOwner && !review.ownerReply && (
        <div className="border-t pt-4">
          {!isReplying ? (
            <button
              onClick={() => setIsReplying(true)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Reply to this review
            </button>
          ) : (
            <form onSubmit={handleReplySubmit} className="space-y-3">
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write your reply to this review..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                rows={3}
              />
              <div className="flex space-x-2">
                <button
                  type="submit"
                  disabled={submittingReply || !reply.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                >
                  {submittingReply ? 'Posting...' : 'Post Reply'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsReplying(false);
                    setReply('');
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default Review;
