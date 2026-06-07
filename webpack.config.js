const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = {
  entry: './js/app.js',

  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.[contenthash].js',
    clean: true,
  },

  // CDN libraries are exposed as globals — no need to bundle them
  externals: {
    bootstrap: 'bootstrap',
    'chart.js': 'Chart',
  },

  module: {
    rules: [
      {
        test: /\.(scss|css)$/i,
        use: [MiniCssExtractPlugin.loader, 'css-loader', 'sass-loader'],
      },
    ],
  },

  plugins: [
    new HtmlWebpackPlugin({
      template: './index.html',
      inject: 'body',
    }),
    new MiniCssExtractPlugin({
      filename: 'styles.[contenthash].css',
    }),
  ],

  devServer: {
    static: {
      directory: path.join(__dirname, '.'),
    },
    port: 3000,
    hot: true,
  },

  resolve: {
    extensions: ['.js'],
  },
};
