
import mongoose from "mongoose";

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    category: {
      type: String,
      required: true,
    },

    excerpt: {
      type: String,
      required: true,
    },

    content: {
      type: String,
      required: true,
    },

    imageUrl: {
      type: String,
      default: "",
    },

    author: {
      type: String,
      default: "Admin",
    },
    sourceName: {
  type: String,
  default: "",
  trim: true,
},

sourceUrl: {
  type: String,
  default: "",
  trim: true,
},

    isFeatured: {
      type: Boolean,
      default: false,
    },

    isBreaking: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
  },
  {
    timestamps: true,
  }
);

const News =
  mongoose.models.News || mongoose.model("News", newsSchema);

export default News;
